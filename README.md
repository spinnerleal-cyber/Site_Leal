# LealDev

**Sites profissionais, lojas virtuais e soluções digitais sob medida.**

Portfólio de Guilherme Leal, desenvolvedor web de Santos (SP), com atendimento remoto nacional e internacional. As páginas abaixo são demonstrações interativas — não são projetos contratados, nem realizam compras, pagamentos ou agendamentos reais.

## Site e idiomas

- [Português](https://spinnerleal-cyber.github.io/Site_Leal/?lang=pt-BR)
- [Español](https://spinnerleal-cyber.github.io/Site_Leal/index-es.html?lang=es)
- [English](https://spinnerleal-cyber.github.io/Site_Leal/index-en.html?lang=en)
- [Français](https://spinnerleal-cyber.github.io/Site_Leal/index-fr.html?lang=fr)

![LealDev — identidade visual](assets/lealdev-share.jpg)

## Experimente as demonstrações

| Projeto | Funcionalidade de exemplo |
| --- | --- |
| [Papelaria personalizada](https://spinnerleal-cyber.github.io/Site_Leal/demo-papelaria.html?lang=pt-BR) | Catálogo, carrinho e pedido |
| [Lava rápido](https://spinnerleal-cyber.github.io/Site_Leal/demo-lava-rapido.html?lang=pt-BR) | Serviços e reserva simulada |
| [Salão de beleza](https://spinnerleal-cyber.github.io/Site_Leal/demo-salao.html?lang=pt-BR) | Apresentação e agendamento |
| [Restaurante](https://spinnerleal-cyber.github.io/Site_Leal/demo-restaurante.html?lang=pt-BR) | Cardápio, carrinho e pedido |
| [Imobiliária](https://spinnerleal-cyber.github.io/Site_Leal/demo-imobiliaria.html?lang=pt-BR) | Filtros de imóveis e visita |
| [Academia](https://spinnerleal-cyber.github.io/Site_Leal/demo-academia.html?lang=pt-BR) | Planos e aula experimental |
| [Barbearia](https://spinnerleal-cyber.github.io/Site_Leal/demo-barbearia.html?lang=pt-BR) | Cortes e reservas |
| [Loja de roupas](https://spinnerleal-cyber.github.io/Site_Leal/demo-loja-roupas.html?lang=pt-BR) | Coleção, tamanhos e carrinho |
| [Clínica odontológica](https://spinnerleal-cyber.github.io/Site_Leal/demo-odontologia.html?lang=pt-BR) | Serviços e consulta simulada |

![Restaurante demonstrativo](assets/restaurante.webp)

Todas as demonstrações podem receber o parâmetro `?lang=pt-BR`, `?lang=es`, `?lang=en` ou `?lang=fr`. Os valores dentro dos exemplos são fictícios e ilustrativos, não são preços de desenvolvimento nem cotações cambiais. **Os serviços da LealDev são sempre cotados individualmente.**

## Contato

- [WhatsApp](https://wa.me/5513981852816)
- E-mail: [guilherme.leal0013@gmail.com](mailto:guilherme.leal0013@gmail.com)

## Desenvolvimento

HTML, CSS e JavaScript nativos, Canvas para a experiência animada, imagens reais das páginas demonstrativas em WebP, hospedagem estática no GitHub Pages. Não há dependência de servidor ou banco de dados para as simulações.

- `index.html`: fonte em português, vitrine e dicionário de traduções.
- `index-es.html`, `index-en.html`, `index-fr.html`: versões estáticas para SEO, geradas pelo script.
- `experience.css/js`: identidade e animações.
- `conversion.css/js`: filtros, ações comerciais e eventos de navegação.
- `demo.css`: estilos comuns aos demos.
- `site-config.js`: configuração opcional de métricas.
- `assets/`: capturas desktop e mobile da versão em português, e imagem de compartilhamento.

Para editar a página principal, altere `index.html` (incluindo o dicionário) e gere as versões estáticas:
```sh
python3 scripts/build_locales.py
python3 -m http.server 8080
```
Acesse `http://localhost:8080/?lang=pt-BR`.

### Analytics (opcional)

Por padrão a medição está desligada. Para habilitar, configure um ID GA4 válido (`G-...`) em `site-config.js`, revise a política de privacidade e publique. O carregamento do Google Analytics ocorre apenas após o visitante aceitar. Os eventos técnicos incluem `demo_open`, `demo_complete`, `portfolio_filter`, `quote_start`, `quote_request` e `contact_click`. Não se enviam textos dos formulários nem as mensagens comerciais nas chamadas de eventos. Cliques de intenção não equivalem a contratos ou mensagens efetivamente enviadas. Configure as conversões desejadas no GA4.

Exemplo de divulgação direcionada: `demo-barbearia.html?lang=es&utm_source=instagram&utm_medium=outreach&utm_campaign=es_barberias`.

### Verificação local

```sh
python3 scripts/verify.py
```

Para testes em navegador e captura desktop/mobile, execute também o teste Playwright em ambiente com Chromium instalado (veja `scripts/smoke.mjs`). Os testes não enviam mensagens reais, e sim verificam os destinos dos links e os fluxos simulados.
