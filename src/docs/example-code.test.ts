import { describe, expect, it } from "vitest";
import { exampleCode } from "./example-code";

describe("exampleCode", () => {
  it("importa los componentes de humanist/components y quita los imports que no se usan", () => {
    const code = "import { Button } from 'humanist';\nimport { Plus } from 'lucide-react';\nimport { fn } from 'storybook/test';\n\nconst Default = () => <Button>Guardar</Button>;";
    expect(exampleCode(code)).toBe("import { Button } from 'humanist/components';\n\nconst Default = () => <Button>Guardar</Button>;");
  });

  it("deja los iconos que el ejemplo usa", () => {
    const code = "import { Icon } from 'humanist';\nimport { Bell, Plus } from 'lucide-react';\n\nconst Default = () => <Icon icon={Bell} />;";
    expect(exampleCode(code)).toBe("import { Icon } from 'humanist/components';\nimport { Bell } from 'lucide-react';\n\nconst Default = () => <Icon icon={Bell} />;");
  });

  it("entiende un import de varias líneas", () => {
    const code = "import {\n  Button,\n  Divider,\n  Link,\n} from 'humanist';\n\nconst Default = () => <Divider />;";
    expect(exampleCode(code)).toBe("import { Divider } from 'humanist/components';\n\nconst Default = () => <Divider />;");
  });

  it("cambia las funciones de los tests por una vacía", () => {
    const code = "import { BadgeFilter } from 'humanist';\nimport { fn } from 'storybook/test';\n\nconst Default = () => <BadgeFilter onRemove={fn()} />;";
    expect(exampleCode(code)).toBe("import { BadgeFilter } from 'humanist/components';\n\nconst Default = () => <BadgeFilter onRemove={() => {}} />;");
  });

  it("quita el meta.story que envuelve el ejemplo", () => {
    expect(exampleCode("meta.story({\n  args: { size: \"sm\" },\n})")).toBe("{\n  args: { size: \"sm\" },\n}");
  });

  it("escribe como componente el icono elegido en los controles, con su import", () => {
    const code = "import { Button } from 'humanist';\n\nconst Default = () => <Button iconLeft=\"Rocket\" iconRight=\"ninguno\">Guardar</Button>;";
    expect(exampleCode(code)).toBe(
      "import { Button } from 'humanist/components';\nimport { Rocket } from 'lucide-react';\n\nconst Default = () => <Button iconLeft={<Rocket />}>Guardar</Button>;",
    );
  });

  it("no repite el import de lucide-react si el ejemplo ya lo tiene", () => {
    const code = "import { Icon } from 'humanist';\nimport { Info } from 'lucide-react';\n\nconst Default = () => <><Icon icon=\"Bell\" /><Icon icon={<Info />} /></>;";
    expect(exampleCode(code)).toContain("import { Info, Bell } from 'lucide-react';");
  });
});
