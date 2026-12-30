<script>
  import { MORAL, DEFESA, BELIGERANCIA, CONSTRUCOES, pronta, tetoPopulacao, estocado, juntar, num } from './refugio.js'

  // O Refúgio só para ler: é o que os jogadores veem e o que o Assimilador vê fora da edição
  let { r } = $props() // com `protegido`: se a Defesa dá conta do Perigo da Região
</script>

<section class="cartao">
  <h2>{r.nome || 'Sem nome'}</h2>
  {#if r.descricao}<p class="descricao">{r.descricao}</p>{/if}
  <dl>
    <div><dt>População</dt><dd>{num(r.populacao)}/{tetoPopulacao(r)}</dd><small>cerca de {num(r.populacao) * 10} pessoas</small></div>
    <div><dt>Reservas</dt><dd class:cheio={estocado(r) > num(r.reservasMax)}>{estocado(r)}/{num(r.reservasMax)}</dd><small>semana {num(r.semana) || 1}</small></div>
    <div><dt>Moral</dt><dd class:cheio={!num(r.moral)}>{num(r.moral)}</dd><small>{MORAL[num(r.moral)]}</small></div>
    <div><dt>Defesa</dt><dd class:cheio={!r.protegido}>{num(r.defesa)}</dd><small>{DEFESA[num(r.defesa)]} · {r.protegido ? 'dá conta da Região' : 'não basta para a Região'}</small></div>
    <div><dt>Mobilidade</dt><dd>{num(r.mobilidade)}</dd><small>leva {num(r.mobilidade) * 10} pessoas</small></div>
    <div><dt>Beligerância</dt><dd>{num(r.beligerancia)}</dd><small>{BELIGERANCIA[num(r.beligerancia)]}</small></div>
  </dl>
  <p><b>Região:</b> Recursos Naturais {num(r.naturais)}{r.fartura?.length ? `, com fartura de ${juntar(r.fartura)}` : ''}</p>
  <p><b>Reservas:</b> {r.reservas.filter((x) => num(x.nivel)).map((x) => `${x.tipo}${x.detalhe ? ` (${x.detalhe})` : ''} ${num(x.nivel)}`).join(' · ') || 'nada estocado'}</p>
  {#if r.construcoes.length}
    <ul>
      {#each r.construcoes as c (c.id)}
        <li>
          <b>{c.nome === 'Outra' ? c.nota || 'Outra' : c.nome}</b>{#if CONSTRUCOES.find(([n]) => n === c.nome)?.[2]}{' '}{num(c.nivel)}{/if}{#if c.nome === 'Reservas Expandidas'}{' '}({c.recurso}){/if}
          {#if c.nome !== 'Outra' && c.nota}<small>{c.nota}</small>{/if}
          <small>{pronta(c) ? '' : `em obras: ${num(c.obra)} de ${num(c.custo)}`}</small>
        </li>
      {/each}
    </ul>
  {/if}
  {#if r.ultima}<p class="fraco">{r.ultima}</p>{/if}
</section>

<style>
  p,
  dl,
  dd {
    margin: 0;
  }
  p,
  ul {
    font-size: 0.92rem;
    overflow-wrap: anywhere;
  }
  .descricao {
    white-space: pre-line;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 12px;
  }
  dt,
  small {
    font-size: 0.78rem;
    color: var(--apagado);
  }
  dd {
    font-size: 1.4rem;
  }
  .cheio {
    color: var(--perigo);
  }
  ul {
    margin: 0;
    padding-left: 18px;
  }
</style>
