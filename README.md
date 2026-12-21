# LealDev

Portfólio estático de Guilherme Leal. HTML, CSS e JavaScript, sem framework.

**Site:** https://spinnerleal-cyber.github.io/Site_Leal/

## Estrutura

- `index.html`, `es/index.html`, `en/index.html`, `fr/index.html`: páginas estáticas localizadas, com canonical e hreflang.
- `tools/index.template.txt` e `tools/translations.json`: fonte das páginas principais.
- `experience.css`, `css/components.css`: estilo compartilhado.
- `experience.js`: animação das partículas, navegação por capítulos e movimento reduzido.
- `js/navigation.js` e `js/quote.js`: navegação e orçamento, independentes do canvas.
- `demo-*.html`: demos com conteúdo e tema próprios, identificadas como simulações e com noindex.
- `js/demos.js`, `js/demo-strings.js`, `css/demos.css`: comportamento, traduções comuns e aparência das demos.

## Alterações no conteúdo

Edite o template e as traduções. Para regenerar as quatro páginas e o sitemap:

```sh
python3 tools/build_pages.py
```

O GitHub Pages publica diretamente os arquivos gerados, sem etapa de build. Para testar localmente:

```sh
python3 -m http.server 8000
```

Visite http://localhost:8000/ ou as subpastas de idioma. O formulário composto exige JavaScript; o link direto de contato permanece acessível sem JavaScript. As demonstrações não realizam compras ou reservas reais.

## Validação

```sh
python3 tools/validate.py
node --test tests/*.test.cjs
```
