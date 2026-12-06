# Fichas — Assimilação RPG

Site para criar e editar fichas de personagem de **Assimilação RPG**, com as contas feitas automaticamente
(Experiência, Aptidões, Instintos, Cabo de Guerra, Saúde, rolagem de dados).

No ar: https://ficha-assimilacao.netlify.app

Feito com Svelte 5 + Vite. As fichas ficam no Supabase, e cada conta vê só as próprias.

> Projeto de fã, sem ligação oficial com o jogo. Os textos são resumos próprios; o livro e a ficha oficial
> (PDFs) não fazem parte do repositório.

## Rodar no computador

```sh
npm install
cp .env.example .env.local   # e preencha com os dados do seu Supabase
npm run dev                  # http://localhost:5173
```

Sem o `.env.local`, o site funciona do mesmo jeito, mas guarda as fichas só no navegador.

## Banco (Supabase)

1. Crie um projeto no Supabase.
2. Rode o `supabase.sql` no SQL Editor. Ele cria a tabela `fichas` e as regras que deixam cada conta ver só as suas fichas.
3. Em Authentication, deixe o login por e-mail ligado.

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | site em modo de desenvolvimento |
| `npm test` | testes das regras e da sincronização |
| `npm run build` | gera o site em `dist/` |

## Publicar

O deploy é automático: cada push na branch `main` faz o Netlify rodar os testes, gerar o site e publicar
(configuração em `netlify.toml`). Se algum teste falhar, o site no ar não muda.
