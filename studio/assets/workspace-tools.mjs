import { starterTemplates } from "./templates.mjs";
import { activity, lineDiff, markdownFile } from "./workspace-data.mjs";

export function workspaceTools(ui) {
  const { $, t, api, element, say, confirm } = ui;
  const dialog = $("workspace-dialog");
  const area = $("workspace-content");
  const notice = $("workspace-notice");
  let generation = 0;
  let view;
  let sensitiveURL;
  function panel(title, task) {
    view = { title, task };
    $("workspace-title").textContent = t(title);
    notice.textContent = "";
    area.replaceChildren();
    const current = ++generation;
    if (!dialog.open) dialog.showModal();
    $("workspace-title").focus();
    return Promise.resolve().then(() => task(current)).catch(error => {
      if (current === generation) notice.textContent = t(error.message);
    });
  }
  function active(current) { return current === generation && dialog.open; }
  function button(label, action, value = false) {
    const node = element("button", t(label), { type: "button", ...(value ? { class: "primary" } : {}) });
    node.onclick = async () => {
      node.disabled = true;
      try { await action(); } catch (error) { if (dialog.open) notice.textContent = t(error.message); else say(error.message); }
      finally { node.disabled = false; }
    };
    return node;
  }
  function field(label, node) {
    const group = element("label");
    group.append(element("span", t(label)), node);
    return group;
  }
  function list(title, rows) {
    const block = element("section");
    const content = element("ul", "", { class: "stats-list" });
    for (const [name, count] of rows) content.append(element("li", count === undefined ? name : `${name} · ${count}`));
    block.append(element("h3", t(title)), rows.length ? content : element("p", t("noStats")));
    return block;
  }
  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = element("a", "", { href: url, download: name });
    if (sensitiveURL) URL.revokeObjectURL(sensitiveURL);
    sensitiveURL = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 3500);
  }
  function cleanup() {
    if (sensitiveURL) URL.revokeObjectURL(sensitiveURL);
    if (dialog.open) dialog.close();
    notice.textContent = "";
    area.replaceChildren();
  }

  $("workspace-close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => { generation++; view = null; notice.textContent = ""; area.replaceChildren(); });

  function templates(mode = "manage") {
    return panel(mode === "manage" ? "templates" : "chooseTemplate", async current => {
      const data = await api("library");
      if (!active(current)) return;
      const list = [...starterTemplates(ui.language()), ...Object.values(data.templates ?? {})];
      const picker = element("select");
      list.forEach(item => picker.append(element("option", item.title, { value: item.id })));
      const preview = element("pre", "", { class: "diff" });
      const update = () => { preview.textContent = list.find(item => item.id === picker.value)?.body ?? ""; };
      picker.onchange = update;
      update();
      area.append(field("chooseTemplate", picker), preview);
      const choices = element("div", "", { class: "actions" });
      if (mode !== "manage") {
        choices.append(button(mode === "new" ? "newPost" : "appendBody", async () => {
          const template = list.find(item => item.id === picker.value);
          dialog.close();
          await ui.applyTemplate(template.body, mode);
        }, true));
        if (mode !== "new") choices.append(button("replaceBody", async () => {
          const template = list.find(item => item.id === picker.value);
          if (await confirm("replaceBody", "templateConfirm")) { dialog.close(); await ui.applyTemplate(template.body, "replace"); }
        }));
      } else {
        const name = element("input", "", { maxlength: "70" });
        const body = element("textarea", "", { rows: "8", maxlength: "12000" });
        let editId = "";
        const edit = custom => { editId = custom?.id ?? ""; name.value = custom?.title ?? ""; body.value = custom?.body ?? ""; };
        choices.append(button("newTemplate", () => { edit(); name.focus(); }));
        choices.append(button("editor", () => { edit(data.templates?.[picker.value]); name.focus(); }));
        choices.append(button("deleteTemplate", async () => {
          if (!data.templates?.[picker.value] || !await confirm("deleteTemplate", "deleteTemplateDetail")) return;
          await api("library", { method: "PUT", data: { action: "template-delete", id: picker.value } });
          say("templateSaved");
          await templates();
        }));
        const form = element("div", "", { class: "workspace-form" });
        form.append(field("templateName", name), field("markdown", body), button("save", async () => {
          await api("library", { method: "PUT", data: { action: "template-save", id: editId || crypto.randomUUID(), title: name.value, body: body.value } });
          say("templateSaved");
          await templates();
        }, true));
        area.append(form);
      }
      area.append(choices);
    });
  }

  function taxonomy() {
    return panel("taxonomy", async current => {
      const data = await api("library");
      if (!active(current)) return;
      area.append(button("manageCategories", () => { dialog.close(); ui.openCategories(); }));
      const search = element("input", "", { type: "search" });
      const old = element("select"), name = element("input", "", { maxlength:"40" });
      const tags = [...new Set([...(data.tags ?? []), ...ui.items().flatMap(item => item.tags)])].sort((a,b) => a.localeCompare(b,ui.language()));
      const populate = () => old.replaceChildren(...tags.filter(value => value.toLowerCase().includes(search.value.toLowerCase())).map(value => element("option", value, { value })));
      const mutate = async action => {
        await api("library", { method: "PUT", data: { action, name: action === "tag-add" ? name.value : old.value, target: name.value } });
        await ui.reload();
        say("tagChanged");
        await taxonomy();
      };
      populate();
      search.oninput = populate;
      const form = element("div", "", { class: "workspace-form" });
      form.append(field("search", search), field("manageTags", old), field("addTag", name),
        button("addTag", () => mutate("tag-add")), button("renameTag", () => mutate("tag-move")),
        button("deleteTag", async () => { if (await confirm("deleteTag", "dangerConfirm")) await mutate("tag-delete"); }));
      area.append(form);
    });
  }

  function stats() {
    return panel("stats", async current => {
      const a = activity(ui.items());
      const countLines = Object.entries(a.counts).map(([key,value]) => [t(key),value]);
      const grid = element("div", "", { class: "stats-grid" });
      grid.append(list("learning", countLines), list("monthSeries", a.months), list("category", a.categories.map(([key, count]) => [ui.category(key), count])),
        list("tags", a.tags), list("recentWriting", a.recent.map(post => [`${post.createdAt.slice(0,10)} · ${post.title || t("untitled")}`])));
      const graph = element("div", "", { class: "activity-grid", role: "img", "aria-label": t("learningCalendar") });
      for (const { day, count } of a.calendar) graph.append(element("span", "", { title: `${day} · ${count}`, "data-level": Math.min(3,count) }));
      area.append(grid, element("h3", t("learningCalendar")), graph);
      const selector = element("select", "", { "aria-label": t("visitors") });
      for (const days of [7,30,90]) selector.append(element("option", ui.language() === "ko" ? `최근 ${days}일` : `Last ${days} days`, { value: days }));
      selector.value = "30";
      const visitor = element("div", "", { class: "stats-grid" });
      let request = 0;
      const load = async () => {
        const expected = ++request;
        visitor.replaceChildren(element("p", t("loading")));
        try {
          const result = await api(`analytics?days=${selector.value}`);
          if (!active(current) || expected !== request) return;
          visitor.replaceChildren(...(result.connected ? [
            list("visitors", [[t("pagesViews"), result.views], [t("visits"), result.visits], [t("journalViews"), result.journal]]),
            list("popular", result.posts.map(item => [item.label, item.count])), list("visitSources", result.sources.map(item => [item.label || t("direct"), item.count])),
            list("daySeries", result.daily.map(item => [item.label, item.count])),
          ] : [element("p", t("analyticsDisconnected"))]));
        } catch (error) { if (active(current) && expected === request) visitor.replaceChildren(element("p", t(error.message))); }
      };
      selector.onchange = load;
      area.append(element("h3", t("visitors")), selector, visitor);
      await load();
    });
  }

  function history(conflict = false) {
    const post = ui.current();
    if (!post?.revision) return say("noHistory");
    return panel(conflict ? "compareConflict" : "history", async current => {
      notice.textContent = t("loading");
      const records = conflict ? [{ sha: "", message: t("serverVersion") }] : await api(`posts/${post.id}/history`);
      if (!active(current)) return;
      notice.textContent = records.length ? "" : t("noHistory");
      if (!records.length) return;
      const selector = element("select");
      records.forEach(record => selector.append(element("option", `${record.date ? new Date(record.date).toLocaleString(ui.language()) + " · " : ""}${record.message}`, { value: record.sha })));
      const details = element("div");
      const compare = async () => {
        const sha = selector.value;
        notice.textContent = t("loading");
        const previous = sha ? await api(`posts/${post.id}/history/${sha}`) : (await api(`posts/${post.id}`)).post;
        if (!active(current) || selector.value !== sha) return;
        notice.textContent = "";
        const before = markdownFile(previous), after = markdownFile(ui.current());
        const diff = element("pre", "", { class: "diff", tabindex: "0" });
        const rows = lineDiff(before, after);
        for (const row of rows) diff.append(element("span", (row.kind === "add" ? "+ " : row.kind === "delete" ? "− " : "  ") + row.text, { class: row.kind }));
        const preview = element("details");
        const oldBody = element("div", "", { class: "prose" });
        if (previous.rendered) oldBody.innerHTML = previous.rendered;
        else oldBody.textContent = previous.body;
        preview.append(element("summary", t("oldVersion")), oldBody);
        const counts = `${t("changeSummary")} · +${rows.filter(row => row.kind === "add").length} / −${rows.filter(row => row.kind === "delete").length}`;
        details.replaceChildren(preview, element("h3", t("compare")), element("p", counts, { class:"muted" }), diff);
      };
      const tools = element("div", "", { class: "actions" });
      tools.append(button("compare", compare));
      if (!conflict) tools.append(button("restoreVersion", async () => {
        if (!await confirm("restoreVersion","restoreDetail")) return;
        await ui.restoreRevision(post.id, selector.value);
        dialog.close();
      }, true));
      area.append(field("history", selector), tools, details);
      await compare();
    });
  }

  async function importFile(file) {
    if (!file || !/\.md$/i.test(file.name) || file.size > 260000) return say("import-invalid");
    await panel("importMarkdown", async current => {
      notice.textContent = t("loading");
      const data = await api("import", { method: "POST", data: { source: await file.text() } });
      if (!active(current)) return;
      notice.textContent = "";
      const problems = [...new Set([...data.images, ...data.relative])];
      if (problems.length) area.append(list("importWarnings", problems.map(value => [value])));
      if (data.platformSyntax) area.append(element("p", t("platformSyntax")));
      area.append(element("pre", data.body.slice(0, 4000), { class: "diff", tabindex:"0" }),
        button("importMarkdown", async () => {
          if (ui.current()?.body.trim() && !await confirm("replaceBody", "importReplace")) return;
          dialog.close();
          ui.import(data);
          say("importDone");
        }, true));
    });
  }
  function exportFile() {
    const post = ui.current();
    if (!post) return;
    download(new Blob([markdownFile(post)], { type: "text/markdown;charset=utf-8" }), `${post.slug || "journal-draft"}.md`);
  }
  function backup() {
    return panel("backup", current => {
      let exporting = false;
      async function zip(scope) {
        if (exporting) return;
        exporting = true;
        try {
          await createArchive(scope);
        } finally { exporting = false; }
      }
      async function createArchive(scope) {
        const visibility = scope === "public";
        const posts = ui.items().filter(item => visibility ? item.public : true);
        if (!posts.length) return say("noPosts");
        notice.textContent = t("exportLoading");
        const { zip: pack, strToU8 } = await import("./vendor/fflate.mjs");
        const files = {};
        for (const [i, item] of posts.entries()) {
          if (!active(current)) return;
          notice.textContent = `${t("exportLoading")} ${i + 1}/${posts.length}`;
          const value = await api(`posts/${item.id}/export?scope=${scope}`);
          const folder = `${value.slug || "draft"}-${item.id.slice(0,8)}/`;
          for (const file of value.files) {
            if (!active(current)) return;
            if (file.text != null) files[folder + file.path] = strToU8(file.text);
            else {
              const response = await fetch(file.href);
              if (!response.ok) throw new Error(response.status === 401 ? "expired" : "github");
              files[folder + file.path] = new Uint8Array(await response.arrayBuffer());
            }
          }
        }
        const archive = await new Promise((resolve, reject) => pack(files, { level: 0 }, (error, value) => error ? reject(error) : resolve(value)));
        if (!active(current)) return;
        download(new Blob([archive], { type: "application/zip" }), `journal-${scope}.zip`);
        notice.textContent = "";
      }
      area.append(button("privateBackup", () => zip("private"), true), button("publicBackup", () => zip("public")));
    });
  }
  function shortcuts() {
    return panel("shortcuts", () => {
      const mod = /Mac/.test(navigator.platform) ? "⌘" : "Ctrl";
      area.append(list("shortcuts", [["saveDraft","S"],["bold","B"],["italic","I"],["undo","Z"],["redo","Shift + Z"],["preview","Shift + P"],["link","K"]]
        .map(([name,key]) => [`${t(name)} · ${mod} + ${key}`]).concat([[`${t("close")} · Esc`]])));
    });
  }
  return { templates, taxonomy, stats, history, importFile, exportFile, backup, shortcuts, cleanup,
    translate: () => { if (view && dialog.open) $("workspace-title").textContent = t(view.title); } };
}
