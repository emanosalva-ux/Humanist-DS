import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { publicSections } from "./repo-markdown";

describe("publicSections", () => {
  it("quita la intro y lo que está sin publicar, y deja las versiones", () => {
    const source = "# Changelog\r\n\r\nIntro\r\n\r\n## Sin publicar\r\n\r\n- Nuevo\r\n\r\n## 0.2.0\r\n\r\n- A\r\n\r\n## 0.1.0\r\n\r\n- B\r\n";
    expect(publicSections(source)).toBe("## 0.2.0\n\n- A\n\n## 0.1.0\n\n- B\n");
  });

  it("funciona sin sección pendiente o si es la última", () => {
    expect(publicSections("# T\n\n## 0.1.0\n\n- B\n")).toBe("## 0.1.0\n\n- B\n");
    expect(publicSections("## 0.1.0\n\n- B\n\n## Sin publicar\n\n- Nuevo\n")).toBe("## 0.1.0\n\n- B\n\n");
  });

  it("el CHANGELOG del repositorio empieza por una versión", () => {
    const changelog = readFileSync(join(__dirname, "../../CHANGELOG.md"), "utf8");
    expect(publicSections(changelog)).toMatch(/^## \[?\d+\.\d+\.\d+/);
  });
});
