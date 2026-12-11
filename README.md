# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Publicação no GitHub Pages

O workflow `.github/workflows/deploy.yml` publica automaticamente a branch `main`
em `https://casadosertaoadm.github.io/calculadora-custos-casa-do-sertao/`.
No repositório do GitHub, selecione **Settings → Pages → Source → GitHub Actions**.

A publicação usa Node.js 20 atualizado (20.19 ou superior), roda os testes e
gera a página estática com `GITHUB_PAGES=true npm run build`. Apenas `dist/client`
é enviado ao Pages; o servidor não é necessário. O comando
`node scripts/prepare-pages.mjs` valida a página, gera `404.html` a partir dela e
inclui `.nojekyll`. Logo, favicon, scripts e estilos usam a base da subpasta.

Na pré-visualização do Lovable, a base continua sendo `/`. Os dados e alíquotas
ficam no navegador: o histórico da pré-visualização não é transferido para o
endereço do GitHub Pages. A primeira publicação precisa ser confirmada na aba
**Actions** do repositório; preparar os arquivos aqui não publica o site.
