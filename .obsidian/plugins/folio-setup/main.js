/*
 * Folio Setup: repairs a vault after a fresh clone.
 *
 * Git keeps each plugin's settings (data.json, manifest.json) but not its code (main.js, styles.css), and not the
 * theme, so a new clone opens with plugins that can't load. When the vault opens, this plugin reads the vault's
 * intended plugins from plugins.json beside it (written by Tools/setup/folio.py from the vault's features), downloads
 * the code of any that is missing from the plugin's latest GitHub release, and turns those plugins on. The same for
 * the theme. A plugin whose code is present is never touched, so one the user turned off stays off.
 * Tools/setup/install_plugins.py does the same from a terminal and reads the same list.
 *
 * Plain JavaScript, no build step: this file is committed (see .gitignore), like hover-fit.
 */
const { Plugin, Notice, requestUrl } = require('obsidian');

const ASSET = (repo, name) => `https://github.com/${repo}/releases/latest/download/${name}`;

module.exports = class FolioSetup extends Plugin {
  onload() {
    this.app.workspace.onLayoutReady(() => this.repair().catch((e) => {
      console.error('Folio Setup:', e);
      new Notice(`Folio Setup: ${e.message || e}`, 10000);
    }));
    this.addCommand({ id: 'repair', name: 'Repair plugins and theme now', callback: () => this.repair(true) });
  }

  async repair(manual = false) {
    const adapter = this.app.vault.adapter;
    const dir = this.manifest.dir;                        // <configDir>/plugins/folio-setup
    const listPath = `${dir}/plugins.json`;
    if (!(await adapter.exists(listPath))) {
      if (manual) new Notice('Folio Setup: no plugins.json beside the plugin.');
      return;
    }
    const list = JSON.parse(await adapter.read(listPath));
    const pluginsDir = `${this.app.vault.configDir}/plugins`;

    const missing = [];
    for (const [id, repo] of Object.entries(list.plugins || {})) {
      if (repo && !(await adapter.exists(`${pluginsDir}/${id}/main.js`))) missing.push([id, repo]);
    }
    const theme = list.theme && list.theme.repo ? list.theme : null;
    const themeDir = theme ? `${this.app.vault.configDir}/themes/${theme.name}` : null;
    const themeMissing = theme && !(await adapter.exists(`${themeDir}/theme.css`));

    if (!missing.length && !themeMissing) {
      if (manual) new Notice('Folio Setup: every plugin and the theme are installed.');
      return;
    }

    const notice = new Notice(`Folio Setup: installing ${missing.map(([id]) => id).concat(themeMissing ? [theme.name] : []).join(', ')}…`, 0);
    const done = [], failed = [];
    for (const [id, repo] of missing) {
      try {
        await this.fetchFiles(repo, `${pluginsDir}/${id}`, ['main.js', 'manifest.json'], ['styles.css']);
        done.push(id);
      } catch (e) {
        console.error(`Folio Setup: ${id} (${repo})`, e);
        failed.push(id);
      }
    }
    let themeDone = false;
    if (themeMissing) {
      try {
        await this.fetchFiles(theme.repo, themeDir, ['theme.css', 'manifest.json'], []);
        themeDone = true;
      } catch (e) {
        console.error(`Folio Setup: theme ${theme.name} (${theme.repo})`, e);
        failed.push(`theme ${theme.name}`);
      }
    }

    // Turn the repaired plugins on (Obsidian may have dropped them from the enabled list when they failed to load).
    const plugins = this.app.plugins;
    if (done.length) {
      await plugins.loadManifests();
      for (const id of done) {
        try {
          if (!plugins.enabledPlugins.has(id)) await plugins.enablePluginAndSave(id);
          else await plugins.loadPlugin(id);
        } catch (e) {
          console.error(`Folio Setup: turning ${id} on`, e);
          failed.push(`${id} (downloaded, didn't start)`);
        }
      }
    }
    if (themeDone) {
      const css = this.app.customCss;
      try {
        if (css.readThemes) await css.readThemes();
        if (css.setTheme) css.setTheme(theme.name);
      } catch (e) {
        console.error('Folio Setup: applying the theme', e);
      }
    }

    notice.hide();
    const parts = [];
    if (done.length) parts.push(`installed ${done.join(', ')}`);
    if (themeDone) parts.push(`theme ${theme.name}`);
    if (failed.length) parts.push(`failed: ${failed.join(', ')} (see the console; or run Tools/setup/install_plugins.py)`);
    new Notice(`Folio Setup: ${parts.join('; ')}.`, failed.length ? 15000 : 6000);
  }

  /** Downloads `required` (all or nothing) and `optional` (kept when present) from the repo's latest release. */
  async fetchFiles(repo, dest, required, optional) {
    const adapter = this.app.vault.adapter;
    const files = [];
    for (const name of required) files.push([name, await this.download(repo, name)]);
    for (const name of optional) {
      try { files.push([name, await this.download(repo, name)]); } catch (e) { /* not every release has it */ }
    }
    if (!(await adapter.exists(dest))) await adapter.mkdir(dest);
    for (const [name, data] of files) await adapter.writeBinary(`${dest}/${name}`, data);
  }

  async download(repo, name) {
    const r = await requestUrl({ url: ASSET(repo, name), throw: false });
    if (r.status !== 200) throw new Error(`${repo} ${name}: HTTP ${r.status}`);
    return r.arrayBuffer;
  }
};
