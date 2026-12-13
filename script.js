let sequenciaVisualTarefas = []; //lista guarda as tarefas cadastradas
let tarefaEmEdicao = null; //guarda o id da tarefa que ta sendo editada
let quantitativoSituacoes = { //guarda a qtd de tarefas em cada situaçao
    aFazer: 0,
    emAndamento: 0,
    concluidas: 0
};
let graficoKanban = null; //guarda o grafico criado

//recupera as tarefas que foram salvas
let tarefasSalvas = localStorage.getItem("kanbanEstadoOperacional");

if (tarefasSalvas != null) {
    sequenciaVisualTarefas = JSON.parse(tarefasSalvas);
}

//seleciona o formulario
document.getElementById("formularioTarefa").addEventListener("submit", function(event) {

    event.preventDefault();

    //pega as informaçoes dadas
    let titulo = document.getElementById("titulo").value; //value preeenche os campos do formulario
    let descricao = document.getElementById("descricao").value;
    let prioridade = document.getElementById("prioridade").value;
    let prazo = document.getElementById("prazo").value;

    if (tarefaEmEdicao == null) { //ve se esta cadastrando ou editando

        let registroTarefaKanban = { //faz registro da tarefa
            id: Date.now(),
            titulo: titulo,
            descricao: descricao,
            prioridade: prioridade,
            prazo: prazo,
            situacao: "A fazer"
        };

        sequenciaVisualTarefas.push(registroTarefaKanban);  //guarda tarefa na lista

        alert("Tarefa cadastrada com sucesso!");
    } else {

        for (let i = 0; i < sequenciaVisualTarefas.length; i++) { //busca pela tarefa que vai ser editada
            if (sequenciaVisualTarefas[i].id == tarefaEmEdicao) {
                sequenciaVisualTarefas[i].titulo = titulo;
                sequenciaVisualTarefas[i].descricao = descricao;
                sequenciaVisualTarefas[i].prioridade = prioridade;
                sequenciaVisualTarefas[i].prazo = prazo;
            }
        }

        tarefaEmEdicao = null; //finaliza ediçao
        document.querySelector("#formularioTarefa button").textContent = "Cadastrar tarefa";
        alert("Tarefa alterada com sucesso!");
    }

    sincronizarEstadoQuadro(); //atualiza a apresentaçao das tarefas
    document.getElementById("formularioTarefa").reset(); //limpa formulario dps do envio
});


//funçao para mostrar as tarefas
function apresentarTarefas() {

    //limpa as 3 colunas
    document.getElementById("colunaAFazer").innerHTML = "";
    document.getElementById("colunaEmAndamento").innerHTML = "";
    document.getElementById("colunaConcluidas").innerHTML = "";

    for (let i = 0; i < sequenciaVisualTarefas.length; i++) { //percorre lista de tarefas
        let tarefa = sequenciaVisualTarefas[i];

        let cartao = document.createElement("div");//cria cartao
        cartao.className = "cartao";

        let nome = document.createElement("h4");//cria titulo
        nome.textContent = tarefa.titulo;

        let texto = document.createElement("p"); //cria descriçao
        texto.textContent = tarefa.descricao;

        let prioridade = document.createElement("p"); //cria prioridade
        prioridade.textContent = "Prioridade: " + tarefa.prioridade;

        if (tarefa.prioridade == "Baixa") { //faz a diferença de prioridade pela cor
            prioridade.className = "prioridade-baixa";
        } else if (tarefa.prioridade == "Média") {
            prioridade.className = "prioridade-media";
        } else {
            prioridade.className = "prioridade-alta";
        }

        //cria o prazo
        let data = document.createElement("p");
        let partesData = tarefa.prazo.split("-"); //split separa a data em 3 partes
        let dataBrasileira = partesData[2] + "/" + partesData[1] + "/" + partesData[0];
        data.textContent = "Prazo: " + dataBrasileira;

        cartao.appendChild(nome); //coloca as informaçoes dentro do cartao
        cartao.appendChild(texto);
        cartao.appendChild(prioridade);
        cartao.appendChild(data);

        let botaoEditar = document.createElement("button"); //cria botao de ediçao
        botaoEditar.textContent = "Editar";

        botaoEditar.addEventListener("click", function() { //quando clicar, chama a funçao de editar
            editarTarefa(tarefa.id);
        });

        cartao.appendChild(botaoEditar);

        let botaoExcluir = document.createElement("button");//cria botao de excluir
        botaoExcluir.textContent = "Excluir";

        botaoExcluir.addEventListener("click", function() { //quando clicar, chama a funçao de excluir
            excluirTarefa(tarefa.id);
        });

        cartao.appendChild(botaoExcluir);

        //cria os botoes para movimentar as tarefas
        if (tarefa.situacao != "A fazer") {
            let botaoAFazer = document.createElement("button");
            botaoAFazer.textContent = "A fazer";

            botaoAFazer.addEventListener("click", function() {
                movimentarTarefa(tarefa.id, "A fazer");
            });
            cartao.appendChild(botaoAFazer);
        }

        if (tarefa.situacao != "Em andamento") {
            let botaoEmAndamento = document.createElement("button");
            botaoEmAndamento.textContent = "Em andamento";

            botaoEmAndamento.addEventListener("click", function() {
                movimentarTarefa(tarefa.id, "Em andamento");
            });

            cartao.appendChild(botaoEmAndamento);
        }

        if (tarefa.situacao != "Concluídas") {
            let botaoConcluidas = document.createElement("button");
            botaoConcluidas.textContent = "Concluídas";

            botaoConcluidas.addEventListener("click", function() {
                movimentarTarefa(tarefa.id, "Concluídas");
            });

            cartao.appendChild(botaoConcluidas);
        }

        if (tarefa.situacao == "A fazer") { //coloca cartao na coluna certa
            document.getElementById("colunaAFazer").appendChild(cartao);
        } else if (tarefa.situacao == "Em andamento") {
            document.getElementById("colunaEmAndamento").appendChild(cartao);
        } else if (tarefa.situacao == "Concluídas") {
            document.getElementById("colunaConcluidas").appendChild(cartao);
        }
    }
}


//funçao pra editar tarefa
function editarTarefa(id) {

    for (let i = 0; i < sequenciaVisualTarefas.length; i++) { //busca pelaa tarefa selecionada
        if (sequenciaVisualTarefas[i].id == id) {
            tarefaEmEdicao = id; //guarda o id da tarefa

            //muda o form com dados atuais
            document.getElementById("titulo").value = sequenciaVisualTarefas[i].titulo;

            document.getElementById("descricao").value = sequenciaVisualTarefas[i].descricao;

            document.getElementById("prioridade").value = sequenciaVisualTarefas[i].prioridade;

            document.getElementById("prazo").value = sequenciaVisualTarefas[i].prazo;

            document.querySelector("#formularioTarefa button").textContent = "Salvar alterações";//muda texto do botao
        }
    }
}


//atualiza o mostrar no quadro
function sincronizarEstadoQuadro() {
    //estabiliza o estado visual das atividades
    apresentarTarefas();
    atualizarIndicadores();
    atualizarDistribuicaoKanban();
    salvarTarefas();
}


//funçao de excluir uma tarefa
function excluirTarefa(id) {
    for (let i = 0; i < sequenciaVisualTarefas.length; i++) { //procura tarefa que vai ser excluída
        if (sequenciaVisualTarefas[i].id == id) {
            let confirmar = confirm("Tem certeza que deseja excluir esta tarefa?");//confirma sobre remover definitivamente

            if (confirmar == true) {
                sequenciaVisualTarefas.splice(i, 1); //exclui tarefa da lista
                //i é a poiscao da tarefa e 1 é a qtd de elemntos a ser excluidos

                sincronizarEstadoQuadro();//atualiza a apresentaçao do quadro
                alert("Tarefa excluída com sucesso!");
            }
        }
    }
}


//funçao para movimentar as tarefas entre as colunas
function movimentarTarefa(id, novaSituacao) {

    for (let i = 0; i < sequenciaVisualTarefas.length; i++) {
        if (sequenciaVisualTarefas[i].id == id) {
            sequenciaVisualTarefas[i].situacao = novaSituacao;
        }
    }

    sincronizarEstadoQuadro();
}


//calcula a quantidade de tarefas em cada situação
function atualizarIndicadores() {

    quantitativoSituacoes.aFazer = 0;
    quantitativoSituacoes.emAndamento = 0;
    quantitativoSituacoes.concluidas = 0;

    for (let i = 0; i < sequenciaVisualTarefas.length; i++) {
        if (sequenciaVisualTarefas[i].situacao == "A fazer") {
            quantitativoSituacoes.aFazer++;
        } else if (sequenciaVisualTarefas[i].situacao == "Em andamento") {
            quantitativoSituacoes.emAndamento++;
        } else if (sequenciaVisualTarefas[i].situacao == "Concluídas") {
            quantitativoSituacoes.concluidas++;
        }
    }

    document.getElementById("indicadorAFazer").textContent = quantitativoSituacoes.aFazer;
    document.getElementById("indicadorEmAndamento").textContent = quantitativoSituacoes.emAndamento;
    document.getElementById("indicadorConcluidas").textContent = quantitativoSituacoes.concluidas;
}


//atualiza o grafico de pizza
function atualizarDistribuicaoKanban() {
    let valoresGrafico = [
        quantitativoSituacoes.aFazer,
        quantitativoSituacoes.emAndamento,
        quantitativoSituacoes.concluidas
    ];

    if (graficoKanban == null) {
        let areaGrafico = document.getElementById("graficoKanban");
        graficoKanban = new Chart(areaGrafico, {
            type: "pie",
            data: {
                labels: ["A fazer", "Em andamento", "Concluídas"],
                datasets: [{
                    data: valoresGrafico,
                    backgroundColor: ["#CB7087", "#EDBECA", "#E6A0B0"]
                }]
            },
            options: {
                responsive: true
            }
        });
    } else {
        graficoKanban.data.datasets[0].data = valoresGrafico;
        graficoKanban.update();
    }
}


//salva as tarefas no navegador
function salvarTarefas() {
    localStorage.setItem("kanbanEstadoOperacional", JSON.stringify(sequenciaVisualTarefas));
}

//mostra as tarefas salvas quando abre a página
sincronizarEstadoQuadro();