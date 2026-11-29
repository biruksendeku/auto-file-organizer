import assert from "node:assert/strict";
import { test } from "node:test";
import app from "../src/app.js";
import { fileFilter } from "../src/utils/fileFilter.js";
import { folderExists } from "../src/utils/folderExists.js";
import { generateUniqueSuffix } from "../src/utils/generateUniqueSuffix.js";

test("organize page is available", async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const address = server.address();
    const response = await fetch(`http://127.0.0.1:${address.port}/organize`);
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.match(body, /Auto|File|Upload/i);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("uploads API returns a directory tree", async () => {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const address = server.address();
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/uploads`,
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.name, "uploads");
    assert.equal(body.type, "directory");
    assert.ok(Array.isArray(body.children));
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("generateUniqueSuffix uses the field name and original extension", () => {
  const suffix = generateUniqueSuffix({
    fieldname: "file",
    originalname: "example.pdf",
  });

  assert.match(suffix, /^file-\d+\.pdf$/);
});

test("fileFilter accepts files with extensions", () => {
  fileFilter({}, { originalname: "document.txt" }, (error, accepted) => {
    assert.equal(error, null);
    assert.equal(accepted, true);
  });
});

test("fileFilter rejects files without extensions", () => {
  fileFilter({}, { originalname: "README" }, (error, accepted) => {
    assert.equal(error.statusCode, 400);
    assert.equal(accepted, undefined);
  });
});

test("folderExists reports a missing extension folder", async () => {
  const exists = await folderExists({
    originalname: "missing-folder-test.extension-that-does-not-exist",
  });

  assert.equal(exists, false);
});
