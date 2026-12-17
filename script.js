const formulario = document.getElementById('form-pokemon');
const campoPokemon = document.getElementById('nome-pokemon');
const botaoBuscar = document.getElementById('botao-buscar');
const mensagem = document.getElementById('mensagem');
const resultado = document.getElementById('resultado');

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const busca = campoPokemon.value.trim().toLowerCase();

  if (!busca) {
    mostrarMensagem('Digite o nome ou número de um Pokémon.', true);
    return;
  }

  // Enquanto a consulta é realizada, evita envios repetidos.
  botaoBuscar.disabled = true;
  botaoBuscar.textContent = 'Buscando...';
  resultado.innerHTML = '';
  mostrarMensagem('Consultando a PokéAPI...');

  try {
    // fetch() faz uma requisição HTTP para o endpoint do Pokémon.
    const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(busca)}`);

    // A API retorna status 404 quando o Pokémon não é encontrado.
    if (!resposta.ok) {
      if (resposta.status === 404) {
        throw new Error('Pokémon não encontrado. Confira o nome ou número e tente novamente.');
      }
      throw new Error('Não foi possível consultar a API. Tente novamente mais tarde.');
    }

    const pokemon = await resposta.json();
    exibirPokemon(pokemon);
    mostrarMensagem('Pokémon encontrado!');
  } catch (erro) {
    mostrarMensagem(erro.message || 'Ocorreu um erro ao buscar o Pokémon.', true);
  } finally {
    botaoBuscar.disabled = false;
    botaoBuscar.textContent = 'Buscar';
  }
});

function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto;
  mensagem.classList.toggle('erro', erro);
}

function exibirPokemon(pokemon) {
  const imagem = pokemon.sprites.other['official-artwork'].front_default
    || pokemon.sprites.front_default
    || '';

  const tipos = pokemon.types
    .map(item => `<span class="tipo">${item.type.name}</span>`)
    .join('');

  const habilidades = pokemon.abilities
    .map(item => item.ability.name.replace('-', ' '))
    .join(', ');

  resultado.innerHTML = `
    <article class="pokemon-card">
      <div class="imagem-area">
        ${imagem ? `<img src="${imagem}" alt="Imagem de ${pokemon.name}">` : '<p>Imagem indisponível</p>'}
      </div>
      <div class="informacoes">
        <span class="numero">Nº ${String(pokemon.id).padStart(3, '0')}</span>
        <h2 class="nome">${pokemon.name}</h2>
        <div class="tipos">${tipos}</div>
        <div class="dados">
          <div class="dado"><small>Altura</small><strong>${(pokemon.height / 10).toFixed(1)} m</strong></div>
          <div class="dado"><small>Peso</small><strong>${(pokemon.weight / 10).toFixed(1)} kg</strong></div>
          <div class="dado"><small>Experiência base</small><strong>${pokemon.base_experience ?? '—'}</strong></div>
          <div class="dado"><small>Habilidades</small><strong>${pokemon.abilities.length}</strong></div>
        </div>
        <p class="habilidades"><strong>Habilidades:</strong> ${habilidades || 'Não informado'}</p>
      </div>
    </article>
  `;
}
