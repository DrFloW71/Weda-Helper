"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const racine = path.resolve(process.argv[2] || path.join(__dirname, "../.."));
const routes = new Map([
    ["/FolderMedical/WedaEchanges/", [path.join(__dirname, "courriers.html"), "text/html"]],
    ["/FolderMedical/AntecedentForm.aspx", [path.join(__dirname, "fiche.html"), "text/html"]],
]);
const manifest = JSON.parse(fs.readFileSync(path.join(racine, "manifest.json"), "utf8"));
const scripts = manifest.content_scripts.flatMap(entry => entry.js || []);
for (const script of [...scripts, "lib/pdf.mjs", "lib/pdf.worker.mjs", "lib/ZXing/index.min.js"]) {
    routes.set("/" + script, [path.join(racine, script), "application/javascript"]);
}

const serveur = http.createServer((req, res) => {
    const route = routes.get(new URL(req.url, "http://localhost").pathname);
    if (!route) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type": route[1] + "; charset=utf-8", "Cache-Control": "no-store" });
    fs.createReadStream(route[0]).pipe(res);
});
serveur.listen(0, "127.0.0.1", () => {
    console.log("http://127.0.0.1:" + serveur.address().port + "/FolderMedical/WedaEchanges/");
});
