---
title: Sobre
description: A API RESTful de Pokémon.
keywords: [sobre]
---

<span id="what-is-this"></span>

## O que é a PokéAPI?

Este site oferece uma interface de `API RESTful` para consultar objetos detalhados, construídos a partir de milhares de linhas de dados sobre [Pokémon](https://en.wikipedia.org/wiki/Pokemon). O foco é a franquia de jogos. Você pode consultar informações sobre Pokémon, golpes, habilidades, tipos, Grupos de Ovos e muito mais.

<span id="what-is-an-api"></span>

## O que é uma API?

> Uma **API (Interface de Programação de Aplicações)** é um contrato que permite a desenvolvedores interagir com uma aplicação por meio de um conjunto de interfaces. Neste caso, a aplicação é um banco de dados com milhares de objetos relacionados a Pokémon, e as interfaces são links `URL`.
>
> Uma **API RESTful** segue um conjunto de convenções flexíveis baseadas em métodos `HTTP`, erros e hiperlinks.

<span id="arent-there-101-other-pokémon-websites-already"></span>

## Já não existem 101 outros sites sobre Pokémon?

Sim, e esse é justamente o problema.

101 versões do mesmo site significam 101 cópias dos **mesmos dados**.

Nosso objetivo é oferecer uma **fonte única de dados** que vários outros sites possam consultar e usar.

Com frequência, principalmente quando um jogo novo ou uma atualização é lançada, esses mais de 101 sites levam **semanas** para atualizar, porque as pessoas precisam inserir as mesmas informações em todos esses lugares diferentes.

Isto resolve esse problema. Se todos esses sites consultassem os dados aqui, teriam as mesmas informações, atualizadas ao mesmo tempo e sem divergências. O resultado é mais **colaboração e consistência** entre sites e aplicativos sobre Pokémon. É bom para todo mundo!

<span id="how-much-information-is-stored-here"></span>

## Quanta informação há aqui?

Muita.

Nosso banco de dados contém **dezenas de milhares** de itens individuais, incluindo:

- `Moves` (golpes)
- `Abilities` (habilidades)
- `Pokémon` (incluindo várias formas)
- `Types` (tipos)
- `Egg Groups` (Grupos de Ovos)
- `Game Versions` (versões dos jogos)
- `Items` (itens)
- `Pokédexes`
- `Pokémon Evolution Chains` (linhas evolutivas)

E isso é só o começo. Consulte a [documentação da API](../v2/) para ver os outros tipos de dados disponíveis.

<span id="the-api-is-missing-stuff"></span>

## Está faltando algo na API?

Nós sabemos. Você pode contribuir com as issues e discussões abertas no [GitHub](https://github.com/PokeAPI/pokeapi/).

<span id="so-who-built-this"></span>

## Quem criou o projeto?

A `V1` da PokéAPI foi criada por [Paul Hallett](https://github.com/phalt) como um projeto de fim de semana, mas logo cresceu além disso. Em dezembro de 2014, Paul descontinuou a `V1` e começou a trabalhar na `V2`.

Foi quando [Zane Adickes](https://github.com/zaneadix) entrou no projeto. Zane gostou muito da ideia original e quis ajudar a expandi-la. Com a orientação de Paul, criou a `API V2` usando uma cópia exata dos dados da série principal de jogos mantidos pelo projeto [Veekun](https://github.com/eevee).

No verão de 2018 no hemisfério norte, Paul decidiu transferir o projeto para a comunidade. Tim Malone, Mark Tse, Sargun Vohra, Charles Marttinen, Alessandro Pezzé, Alberto Oliveira da Silva e Lucio Merotta começaram a planejar mudanças na infraestrutura para melhorar o desempenho e reduzir os custos de hospedagem. Uma etapa importante foi converter a API para servir arquivos `JSON` estáticos, com a ajuda da ferramenta [`PokeAPI/ditto`](https://github.com/PokeAPI/ditto), criada por Sargun. Charles também reconstruiu o site. O trabalho foi concluído em outubro de 2018.

Depois dessa reformulação, a PokéAPI ganhou muitos novos usuários graças ao novo desempenho extremamente rápido. Para ter uma referência, a consulta ao conhecido [recurso de Magikarp](https://pokeapi.co/api/v2/pokemon/magikarp) passou a levar `~80ms`, em vez de vários segundos.

Um marco importante veio no verão de 2020 no hemisfério norte, quando o repositório da PokéAPI chegou a **2.000 estrelas** no GitHub e, em um único mês, atendeu a **100 milhões** de chamadas à API.

Em agosto de 2020, a comunidade da PokéAPI decidiu [criar temporariamente um fork](https://github.com/PokeAPI/pokeapi/issues/520) do [`veekun/pokedex`](https://github.com/veekun/pokedex), que era a fonte de dados principal e única. A iniciativa permitiu adicionar dados da `generation-8`, que ainda não estavam disponíveis no Veekun. As pessoas abaixo ajudaram a buscar e formatar esses dados e os das gerações seguintes: [Alessandro Pezzé](https://github.com/Naramsim), [Hoang Quoc Trung](https://github.com/ichbinfrog), [Chandler Mahkorn](https://github.com/CMahk), [André Sousa](https://github.com/AndreArrebola), [Alexander Whan](https://github.com/alex-whan), [Austin Jones](https://github.com/myoKun345), [tomi-912](https://github.com/tomi-912), [Eric Donders](https://github.com/ercdndrs), [Gaël Dottel](https://github.com/pifopi), [Parnassius](https://github.com/Parnassius) e [Anh Thang](https://github.com/anhthang).

Em janeiro de 2023, [bitomic](https://github.com/bitomic), [Kohki Miki](https://github.com/giginet), [Paul-Émile](https://github.com/pebou) e [tillfox](https://github.com/tillfox) coletaram dados da geração IX na web e os adicionaram ao projeto.

Em 2024, com a ajuda de [Indyandie](https://github.com/Indyandie), foi possível gerar schemas OpenAPI de forma programática.

Em 2025, lançamos um endpoint GraphQL que oferece uma sintaxe mais simples para criar consultas.

Em 2026, um aumento no número de contribuidores trouxe:

- mudanças e adições importantes ao schema para tornar os dados da API mais confiáveis e compreensíveis;
- uma atualização necessária do Django;
- limpeza de código;
- o preenchimento de muitas informações ausentes sobre encontros;
- uma nova reformulação e implementação do site.

[jemarq04](https://github.com/jemarq04), [FallenDeity](https://github.com/FallenDeity), [notblisy](https://github.com/notblisy), [MiquelRForgeFlow](https://github.com/MiquelRForgeFlow), [anhthang](https://github.com/anhthang), [ItsMeJoji](https://github.com/ItsMeJoji) e [Machine-Maker](https://github.com/Machine-Maker) estiveram entre os contribuidores mais ativos. Agradecemos a dedicação de todos.

Atualmente, o projeto PokéAPI é mantido por [Paul Hallett](https://github.com/phalt), [Tim Malone](https://github.com/tdmalone) e [Alessandro Pezzé](https://github.com/Naramsim). [FallenDeity](https://github.com/FallenDeity) e [jemarq04](https://github.com/jemarq04) também fazem parte da equipe principal de manutenção.

Também temos uma [organização no GitHub](https://github.com/pokeapi) da qual você pode participar.

<span id="where-did-you-get-all-of-this-data"></span>

## De onde vieram os dados?

Reunimos as informações deste site a partir de várias fontes.

O [Veekun](https://github.com/veekun) mantém uma ótima [Pokédex](http://veekun.com/dex) e um [projeto de código aberto](https://github.com/veekun/pokedex) com muitos dados em arquivos `CSV`. Usamos esse material para ampliar o banco de dados da PokéAPI.

Dados mais recentes são coletados de outras fontes consideradas confiáveis.

<span id="whats-the-technology-stack"></span>

## Quais tecnologias são usadas no projeto?

Até novembro de 2018, a API e o site faziam parte de um único projeto [`Python`](https://python.org), desenvolvido com o framework [`Django`](https://djangoproject.com) e um banco de dados [`PostgreSQL`](https://www.postgresql.org). O [`Django REST Framework`](http://www.django-rest-framework.org/) expunha os dados por meio de uma `API RESTful`. O projeto era hospedado no [`DigitalOcean`](https://www.digitalocean.com/), inicialmente pago por Paul e depois patrocinado diretamente pela própria DigitalOcean.

Em outubro de 2018, a API passou a servir arquivos `JSON` estáticos de forma totalmente compatível com as URLs existentes. Isso permitiu hospedar a PokéAPI em uma solução estática de baixo custo ([`Firebase`](https://firebase.google.com/) Hosting e cache da [`Cloudflare`](https://www.cloudflare.com/)), com grandes melhorias de desempenho e estabilidade.

A hospedagem estática exigiu uma etapa de build antes do deploy, executada pelo [`CircleCI`](https://circleci.com/), nosso sistema de build. Essa etapa inicia uma cópia local do projeto [`PokeAPI/pokeapi`](https://github.com/PokeAPI/pokeapi) com Django e salva cada endpoint possível como um arquivo `JSON` usando [`PokeAPI/ditto`](https://github.com/PokeAPI/ditto). Depois, os arquivos são enviados ao Firebase e disponibilizados ao público por uma [função do Firebase](https://github.com/PokeAPI/deploy) acionada pelo CircleCI.

O site de documentação começou com [`React Static`](https://github.com/react-static/react-static), criado por [Charles Marttinen](https://github.com/charlesmarttinen). Como o React Static entrou em uma pausa por tempo indeterminado, o site foi reconstruído com [`Astro`](https://github.com/withastro/astro) e [`Starlight`](https://github.com/withastro/starlight) por [Indyandie](https://github.com/indyandie) e [FallenDeity](https://github.com/fallendeity). O CircleCI continua responsável pela build e deploy dos arquivos estáticos no Firebase.
