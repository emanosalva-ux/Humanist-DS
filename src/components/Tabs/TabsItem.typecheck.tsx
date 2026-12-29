/** Restricciones de tipos de `Tabs`, `TabsItem` y `TabsPanel`. No se ejecuta: lo comprueba `npm run typecheck`. */
import { Tabs } from "./Tabs";
import { TabsItem } from "./TabsItem";
import { TabsPanel } from "./TabsPanel";

declare const RouterLink: (props: { to: string; className?: string; children?: React.ReactNode }) => React.ReactNode;

export const allowed = [
  <Tabs aria-label="a" defaultValue="a" items={null} />,
  <Tabs aria-labelledby="a" value="a" onValueChange={(value) => value.trim()} items={null}><TabsPanel value="a" /></Tabs>,
  <Tabs type="links" aria-label="a" items={null} />,
  <TabsItem value="a" disabled onClick={(event) => event.currentTarget.value}>a</TabsItem>,
  <TabsItem href="/a" selected>a</TabsItem>,
  <TabsItem as="a" href="/a">a</TabsItem>,
  <TabsItem as={RouterLink} to="/a" selected>a</TabsItem>,
];

export const rejected = [
  // @ts-expect-error necesita un nombre
  <Tabs defaultValue="a" items={null} />,
  // @ts-expect-error con panels siempre hay una elegida
  <Tabs aria-label="a" items={null} />,
  // @ts-expect-error value y defaultValue no van juntas
  <Tabs aria-label="a" value="a" defaultValue="a" items={null} />,
  // @ts-expect-error con links no hay valor
  <Tabs type="links" aria-label="a" value="a" items={null} />,
  // @ts-expect-error con links no hay paneles
  <Tabs type="links" aria-label="a" items={null}><p>a</p></Tabs>,
  // @ts-expect-error necesita value o un enlace
  <TabsItem>a</TabsItem>,
  // @ts-expect-error con panels, la elegida la sabe Tabs
  <TabsItem value="a" selected>a</TabsItem>,
  // @ts-expect-error un enlace no se deshabilita
  <TabsItem href="/a" disabled>a</TabsItem>,
  // @ts-expect-error un enlace necesita href
  <TabsItem as="a">a</TabsItem>,
  // @ts-expect-error el router de ejemplo necesita `to`
  <TabsItem as={RouterLink}>a</TabsItem>,
  // @ts-expect-error el panel necesita su value
  <TabsPanel>a</TabsPanel>,
];
