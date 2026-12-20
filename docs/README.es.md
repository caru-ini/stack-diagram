# stack-diagram

[![Release](https://img.shields.io/github/v/release/caru-ini/stack-diagram)](https://github.com/caru-ini/stack-diagram/releases/latest)
[![License](https://img.shields.io/github/license/caru-ini/stack-diagram)](../LICENSE)
[![skills.sh](https://skills.sh/b/caru-ini/stack-diagram)](https://skills.sh/caru-ini/stack-diagram)

[English](../README.md) | **Español** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [한국어](README.ko.md)

Describe tu stack en una frase y obtén un diagrama de arquitectura con logotipos oficiales.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="hero-dark.png">
  <img src="hero.png" alt="Diagrama de arquitectura: un usuario accede por HTTPS a Next.js en Vercel; Next.js llama mediante RPC a una API Hono en el mismo despliegue; Hono consulta Neon por SQL y llama a Clerk para las sesiones y a Stripe para los pagos; GitHub Actions realiza el despliegue" width="100%">
</picture>

> Diagram our stack: Next.js and a Hono API on Vercel. Postgres on Neon, auth with Clerk, payments with Stripe. GitHub Actions deploys.

```bash
npx skills add caru-ini/stack-diagram
```

Compatible con Claude Code, Codex, Cursor y [otros agentes que admiten skills](https://agentskills.io). En las aplicaciones de Claude, descarga `stack-diagram.zip` desde [Releases](https://github.com/caru-ini/stack-diagram/releases/latest) y súbelo como skill.

## Más ejemplos

<table>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="tooling-dark.png">
        <img src="tooling.png" alt="Diagrama de herramientas para un monorepo: un desarrollador envía cambios a GitHub Actions, que ejecuta Turborepo y publica en npm; en el workspace de pnpm, Lefthook ejecuta Biome antes de cada commit y Turborepo ejecuta Biome y Vitest" width="100%">
      </picture>
      <p><b>Herramientas de desarrollo, no solo servicios en la nube</b></p>
      <blockquote>Dibuja nuestras herramientas de monorepo: un workspace de pnpm con Turborepo, Biome, Vitest y Lefthook. GitHub Actions ejecuta CI y publica en npm.</blockquote>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="ai-dark.png">
        <img src="ai.png" alt="Diagrama de una aplicación de IA: un usuario consulta Next.js en Vercel, que realiza una búsqueda vectorial en Supabase pgvector y envía un prompt a Claude; Inngest sincroniza documentos de Notion cada noche y almacena embeddings en Supabase" width="100%">
      </picture>
      <p><b>Aplicaciones de IA</b></p>
      <blockquote>Dibuja nuestro chatbot de documentación: Next.js en Vercel busca en Supabase pgvector y responde con Claude. Inngest sincroniza Notion cada noche.</blockquote>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="aws-dark.png">
        <img src="aws.png" alt="Diagrama de AWS: un usuario accede por HTTPS a CloudFront; CloudFront sirve las rutas estáticas desde S3 y envía las rutas de API a un ALB en una subred pública de una VPC; el ALB reenvía las peticiones a Fargate en una subred privada, que consulta RDS por SQL y usa ElastiCache como caché" width="100%">
      </picture>
      <p><b>AWS, con los iconos oficiales de AWS</b></p>
      <blockquote>Dibuja nuestra aplicación en AWS: CloudFront delante de S3 y de un ALB en una subred pública. Fargate, RDS y ElastiCache están en una subred privada.</blockquote>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="gcp-dark.png">
        <img src="gcp.png" alt="Diagrama de Google Cloud: un usuario accede por HTTPS a Cloud Load Balancing; el balanceador sirve las rutas estáticas desde Cloud Storage y envía las rutas de API a GKE en una región de una VPC; GKE consulta Cloud SQL por SQL y usa Memorystore como caché" width="100%">
      </picture>
      <p><b>Google Cloud, con los iconos oficiales de Google</b></p>
      <blockquote>Dibuja nuestra aplicación en Google Cloud: un balanceador global delante de Cloud Storage y GKE. GKE, Cloud SQL y Memorystore se ejecutan en una región de una VPC.</blockquote>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="azure-dark.png">
        <img src="azure.png" alt="Diagrama de Azure: un usuario accede por HTTPS a Azure Front Door; Front Door sirve las rutas estáticas desde Azure Blob Storage y envía las rutas de API a Azure App Service en la región Japan East; App Service consulta Azure SQL Database por SQL y usa Azure Managed Redis como caché, ambos mediante puntos de conexión privados en una red virtual" width="100%">
      </picture>
      <p><b>Azure, con los iconos oficiales de Microsoft</b></p>
      <blockquote>Dibuja nuestra aplicación en Azure: Front Door delante de Blob Storage y App Service. App Service accede a Azure SQL y Managed Redis mediante puntos de conexión privados en una VNet.</blockquote>
    </td>
  </tr>
</table>

## Tema claro y oscuro

Cada diagrama se genera en ambos temas. Las tarjetas permanecen blancas para conservar los colores originales de los logotipos; las etiquetas de grupo cambian al logotipo de la marca para el tema oscuro.

<img src="light-dark.png" alt="Diagrama de herramientas del monorepo dividido en diagonal: tema claro arriba a la izquierda y tema oscuro abajo a la derecha" width="100%">

## Compártelo como artefacto

El diagrama es un único archivo HTML con las fuentes y los logotipos integrados, por lo que se muestra en cualquier lugar sin conexión a la red. Publícalo como un artefacto de Claude y comparte el enlace, o añádelo a un repositorio o una wiki. Los PNG y el componente de React se generan a partir del mismo archivo.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="html-page-dark.png">
  <img src="html-page.png" alt="Diagrama del chatbot de documentación mostrado como una página HTML en una ventana del navegador, con título, descripción breve, diagrama, leyenda y pie de página" width="100%">
</picture>

## Comparte en la galería

Después de dibujar el diagrama, el agente te ofrecerá una vez publicarlo en la galería pública: <https://stacks.caru.moe>. Te mostrará qué será público (los PNG en tema claro y oscuro, un título en inglés, las tecnologías y un nombre para mostrar) y solo lo publicará después de que confirmes dos veces. Tu prompt nunca se envía. Iniciar sesión con GitHub es opcional y no se muestra públicamente; solo permite borrar la publicación más adelante. El código fuente del sitio está en [`site/`](../site).

## Qué incluye

- **Logotipos oficiales, obtenidos automáticamente.** Se buscan en [svgl](https://svgl.app), luego en [devicon](https://devicon.dev), [gilbarbara/logos](https://github.com/gilbarbara/logos) o en el repositorio oficial de la marca. Los iconos de AWS, Google Cloud, Azure, Kubernetes y los proyectos de CNCF provienen de los paquetes oficiales de cada proveedor: [AWS](https://aws.amazon.com/architecture/icons/), [Google Cloud](https://cloud.google.com/icons), [Azure](https://learn.microsoft.com/en-us/azure/architecture/icons/), [Kubernetes](https://github.com/kubernetes/community/tree/master/icons) y [CNCF](https://github.com/cncf/artwork). Databricks no ofrece un paquete de iconos, por lo que sus iconos de producto se obtienen de las ilustraciones de databricks.com mediante el catálogo comunitario [databricks-architecture-icons](https://github.com/oieduardorabelo/databricks-architecture-icons). Los iconos de Tencent Cloud provienen de [su propia biblioteca de iconos](https://cloud.tencent.com/act/event/icons), y los de Alibaba Cloud, de la [colección en iconfont.cn](https://www.iconfont.cn/collections/detail?cid=21408) de su centro de diseño, ya que Alibaba no publica ningún paquete. Los logotipos nunca se recolorean ni se redibujan.
- **Las flechas no atraviesan el texto.** Las líneas rodean las etiquetas; el agente renderiza y revisa el diagrama antes de entregarlo.
- **El formato que necesitas.** Un archivo HTML independiente (predeterminado), PNG, un componente React sin dependencias, un artefacto o un archivo de draw.io para editarlo a mano.

Se requiere Python 3.9 o posterior y acceso a Internet para obtener los logotipos. La exportación a PNG y a draw.io utiliza Playwright con Chromium.

## Historial de estrellas

<a href="https://www.star-history.com/?repos=caru-ini%2Fstack-diagram&type=date&legend=top-left">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=caru-ini/stack-diagram&type=date&theme=dark&legend=top-left">
    <img src="https://api.star-history.com/chart?repos=caru-ini/stack-diagram&type=date&legend=top-left" alt="Gráfico de estrellas de GitHub de caru-ini/stack-diagram a lo largo del tiempo" width="100%">
  </picture>
</a>

## Licencias y marcas registradas

- Código y documentación: MIT; consulta `LICENSE`.
- Fuentes incluidas: SIL Open Font License 1.1; consulta `skills/stack-diagram/assets/fonts/`.
- Los logotipos **no** se incluyen con la skill. Se descargan durante la generación desde [svgl](https://svgl.app), [devicon](https://devicon.dev) (MIT), [gilbarbara/logos](https://github.com/gilbarbara/logos) (CC0), [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), [Google Cloud product icons](https://cloud.google.com/icons), [Azure icons](https://learn.microsoft.com/en-us/azure/architecture/icons/), [Kubernetes Community Icons](https://github.com/kubernetes/community/tree/master/icons) (Apache-2.0 / CC-BY-4.0), [CNCF Artwork](https://github.com/cncf/artwork) (sujeto a las directrices de uso de marcas de Linux Foundation), ilustraciones de Databricks de databricks.com localizadas mediante [databricks-architecture-icons](https://github.com/oieduardorabelo/databricks-architecture-icons) (el catálogo tiene licencia MIT y no es oficial ni está respaldado por Databricks; las ilustraciones siguen siendo propiedad de Databricks), [Tencent Cloud product icons](https://cloud.tencent.com/act/event/icons), iconos de producto de Alibaba Cloud de la [colección de iconfont](https://www.iconfont.cn/collections/detail?cid=21408) del centro de diseño de Alibaba Cloud, [Lucide](https://lucide.dev) (ISC) o el sitio o repositorio de la propia marca. Las imágenes de ejemplo de `docs/` muestran logotipos de terceros. Los nombres y logotipos de las marcas son marcas registradas de sus respectivos propietarios; su uso en un diagrama no implica respaldo. Los scripts nunca recolorean ni alteran los logotipos. Microsoft permite usar los iconos de Azure en diagramas de arquitectura, materiales de formación y documentación.
