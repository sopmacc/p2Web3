const form = document.getElementById('formCliente');
const campoCep = document.getElementById('cep');
const btnBuscarCep = document.getElementById('btnBuscarCep');
const mensagemCep = document.getElementById('mensagemCep');
const mensagemForm = document.getElementById('mensagemForm');
const listaClientes = document.getElementById('listaClientes');

const campos = {
  logradouro: document.getElementById('logradouro'),
  bairro: document.getElementById('bairro'),
  cidade: document.getElementById('cidade'),
  uf: document.getElementById('uf')
};

const clientes = [];
function mostrarMensagem(elemento, texto, tipo) {
  elemento.innerHTML = '<div class="alert alert-' + tipo + ' py-2 mb-0">' + texto + '</div>';
}

function limparMensagem(elemento) {
  elemento.innerHTML = '';
}

function limparEndereco() {
  Object.values(campos).forEach(function (campo) {
    campo.value = '';
  });
}

function somenteDigitos(valor) {
  return valor.replace(/\D/g, '');
}

campoCep.addEventListener('input', function () {
  let digitos = somenteDigitos(campoCep.value).slice(0, 8);
  if (digitos.length > 5) {
    digitos = digitos.slice(0, 5) + '-' + digitos.slice(5);
  }
  campoCep.value = digitos;
});

async function buscarCep() {
  limparMensagem(mensagemCep);
  limparEndereco();

  const cep = somenteDigitos(campoCep.value);
  if (cep.length !== 8) {
    mostrarMensagem(mensagemCep, 'CEP inválido. Digite um CEP com 8 dígitos.', 'warning');
    return;
  }

  btnBuscarCep.disabled = true;
  btnBuscarCep.textContent = 'Buscando...';

  try {
    const resposta = await fetch('https://viacep.com.br/ws/' + cep + '/json/');

    if (!resposta.ok) {
      throw new Error('Falha na consulta');
    }

    const dados = await resposta.json();
    if (dados.erro) {
      mostrarMensagem(mensagemCep, 'CEP não encontrado.', 'danger');
      return;
    }

    campos.logradouro.value = dados.logradouro;
    campos.bairro.value = dados.bairro;
    campos.cidade.value = dados.localidade;
    campos.uf.value = dados.uf;

    mostrarMensagem(mensagemCep, 'Endereço encontrado. Informe o número.', 'success');
    document.getElementById('numero').focus();
  } catch (erro) {
    mostrarMensagem(mensagemCep, 'Erro ao consultar o CEP. Tente novamente.', 'danger');
  } finally {
    btnBuscarCep.disabled = false;
    btnBuscarCep.textContent = 'Buscar CEP';
  }
}

btnBuscarCep.addEventListener('click', buscarCep);
campoCep.addEventListener('change', function () {
  limparEndereco();
});

function escapar(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function renderizarLista() {
  if (clientes.length === 0) {
    listaClientes.innerHTML =
      '<tr id="linhaVazia"><td colspan="5" class="text-center text-muted">Nenhum cliente cadastrado.</td></tr>';
    return;
  }

  listaClientes.innerHTML = clientes.map(function (c) {
    return '<tr>' +
      '<td>' + escapar(c.nome) + '</td>' +
      '<td>' + escapar(c.email) + '</td>' +
      '<td>' + escapar(c.telefone) + '</td>' +
      '<td>' + escapar(c.cep) + '</td>' +
      '<td>' + escapar(c.endereco) + '</td>' +
      '</tr>';
  }).join('');
}

form.addEventListener('submit', function (evento) {
  evento.preventDefault();
  limparMensagem(mensagemForm);

  const nome = document.getElementById('nome').value.trim();
  const email = document.getElementById('email').value.trim();
  const telefone = document.getElementById('telefone').value.trim();
  const cep = somenteDigitos(campoCep.value);
  const numero = document.getElementById('numero').value.trim();
  const complemento = document.getElementById('complemento').value.trim();

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const enderecoValido = campos.logradouro.value && campos.bairro.value &&
                         campos.cidade.value && campos.uf.value;

  if (!nome) {
    mostrarMensagem(mensagemForm, 'Informe o nome.', 'danger');
    return;
  }
  if (!email || !emailValido) {
    mostrarMensagem(mensagemForm, 'Informe um e-mail válido.', 'danger');
    return;
  }
  if (cep.length !== 8) {
    mostrarMensagem(mensagemForm, 'Informe um CEP com 8 dígitos.', 'danger');
    return;
  }
  if (!enderecoValido) {
    mostrarMensagem(mensagemForm, 'Clique em "Buscar CEP" para preencher um endereço válido.', 'danger');
    return;
  }
  if (!numero) {
    mostrarMensagem(mensagemForm, 'Informe o número do endereço.', 'danger');
    return;
  }

  let endereco = campos.logradouro.value + ', ' + numero;
  if (complemento) {
    endereco += ' - ' + complemento;
  }
  endereco += ', ' + campos.bairro.value + ', ' + campos.cidade.value + ' - ' + campos.uf.value;

  clientes.push({
    nome: nome,
    email: email,
    telefone: telefone,
    cep: campoCep.value,
    endereco: endereco
  });

  renderizarLista();
  form.reset();
  limparEndereco();
  limparMensagem(mensagemCep);
  mostrarMensagem(mensagemForm, 'Cliente cadastrado com sucesso.', 'success');
});