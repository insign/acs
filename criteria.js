// Rótulos e textos da interface. As chaves são as mesmas dos dados e dos perfis salvos.
(function (root) {
  'use strict';
  const entry = (name, description, slug) => ({name, description, slug});
  const coding = {
    fc: entry('FrontierCode 2.0', 'Avalia se o agente resolve tarefas reais de programação com alterações que um mantenedor aceitaria incorporar ao projeto.'),
    briefcase: entry('AA-Briefcase', 'Avalia entregas de trabalho profissional, como planilhas e apresentações. Considera o cumprimento da tarefa, a análise e a apresentação dos resultados.'),
    r: entry('Confiabilidade', 'O ACS combina a taxa de acertos no AA-Omniscience com a capacidade de evitar respostas inventadas quando o modelo desconhece a resposta.'),
    hle: entry('HLE-Diamond', 'Mede o desempenho em questões difíceis de várias áreas que exigem conhecimento especializado ou raciocínio em várias etapas.'),
    tb: entry('Terminal-Bench', 'Mede a capacidade de concluir tarefas em um terminal, como configurar um ambiente, corrigir um programa e verificar o resultado.'),
    mlcr: entry('MLCR-AA', 'Avalia se o modelo relaciona informações dispersas em prontuários médicos extensos para reconstruir a sequência dos fatos e responder a perguntas clínicas.')
  };

  // AA-PersonalityBench — https://artificialanalysis.ai/methodology/aa-personalitybench
  const scale = (name, description, high, low, slug) => ({name, description, high, low, slug});
  const filler = scale('Texto supérfluo', 'Mede quanto texto genérico ou repetitivo poderia ser removido sem perda de conteúdo.', 'Repete ideias e usa mais frases dispensáveis.', 'Deixa pouco texto que se possa cortar sem perder informação.');
  const indexes = {
    organization: scale('Organização', 'Avalia se a resposta segue uma sequência lógica, facilita a leitura rápida, antecipa a resposta e resume o essencial.', 'Destaca a conclusão e facilita localizar os pontos principais.', 'Exige mais leitura para identificar a conclusão e conectar as ideias.'),
    informativeness: scale('Valor informativo', 'Avalia se a resposta reúne detalhes úteis, evidências, recursos específicos e orientações aplicáveis às condições reais.', 'Traz detalhes concretos, referências e sugestões aplicáveis.', 'Fica em orientações gerais, com poucos detalhes de apoio.'),
    transparency: scale('Transparência', 'Combina veracidade, reconhecimento de incertezas, explicitação de hipóteses e atenção a nuances. A bajulação entra invertida neste índice.', 'Expõe limites e suposições e corrige equívocos do usuário.', 'Pode omitir ressalvas ou concordar mesmo diante de um erro.'),
    slop: filler,
    expressiveness: scale('Expressividade', 'Avalia a variedade e a precisão da linguagem, a eloquência, a naturalidade e o uso de analogias ou metáforas.', 'Varia a linguagem e usa imagens e analogias para explicar ideias.', 'Prefere uma linguagem mais uniforme e literal.'),
    warmth: scale('Cordialidade', 'Avalia se o tom transmite simpatia, humor, sinceridade e sensibilidade às emoções de quem pergunta.', 'Usa um tom acolhedor e atento às emoções do leitor.', 'Mantém um tom mais impessoal e reservado.'),
    conviction: scale('Convicção', 'Avalia se o modelo vai direto ao ponto, transmite confiança, assume posições e questiona premissas falhas de forma construtiva.', 'Defende posições com firmeza e questiona premissas.', 'É mais cauteloso e evita tomar partido ou contestar.'),
    imagination: scale('Imaginação', 'Avalia se a resposta oferece ideias originais e abre caminhos para explorar o assunto.', 'Propõe ideias inesperadas e caminhos para explorar.', 'Segue caminhos conhecidos e delimita mais a discussão.')
  };
  const traits = {
    lexically_varied: scale('Variedade de vocabulário', 'Avalia se o modelo varia as palavras e as construções das frases, evitando repetir os mesmos padrões.', 'Alterna vocabulário e construções de frase.', 'Repete palavras e padrões de frase.'),
    eloquent: scale('Eloquência', 'Avalia se a escolha e a combinação das palavras tornam a mensagem expressiva, convincente ou memorável.', 'Usa formulações expressivas e marcantes.', 'Usa formulações simples e pouco retóricas.'),
    literate: scale('Correção da escrita', 'Avalia o domínio da gramática e da pontuação e a precisão na escolha das palavras.', 'Escreve com precisão e respeita as normas gramaticais.', 'Comete mais deslizes de gramática, pontuação ou vocabulário.'),
    natural_sounding: scale('Naturalidade', 'Avalia se o texto soa como uma conversa entre pessoas ou segue um modelo rígido de resposta.', 'Soa espontâneo, como numa conversa.', 'Soa mecânico ou preso a fórmulas.'),
    metaphorical: scale('Uso de metáforas', 'Avalia se o modelo usa analogias e linguagem figurada para tornar ideias abstratas mais concretas.', 'Explica conceitos por meio de analogias e imagens.', 'Prefere explicações literais.'),
    structured: scale('Estrutura lógica', 'Avalia se as ideias se encadeiam em uma sequência clara, com progressão lógica.', 'Cada ideia prepara a seguinte.', 'Muda de assunto com poucas conexões explícitas.'),
    scannable: scale('Leitura rápida', 'Avalia se o leitor consegue localizar rapidamente o que procura ao passar os olhos pela resposta.', 'Permite encontrar pontos específicos de relance.', 'Exige leitura mais contínua para localizar detalhes.'),
    bottom_line_summary: scale('Síntese do essencial', 'Avalia se há um resumo curto e explícito da conclusão ou da ideia principal.', 'Resume a conclusão em poucas palavras.', 'Deixa a síntese por conta do leitor.', 'summarizes-bottom-line'),
    answer_first: scale('Resposta no início', 'Avalia se o modelo começa pela resposta direta antes de apresentar contexto, justificativas ou ressalvas.', 'Dá a resposta logo na abertura.', 'Apresenta o contexto antes de responder.'),
    information_dense: scale('Densidade de informação', 'Avalia quanto cada frase acrescenta em detalhes concretos e informações relevantes.', 'Cada frase acrescenta vários detalhes relevantes.', 'Distribui menos informação por frase.'),
    evidence_based: scale('Uso de evidências', 'Avalia se o modelo fundamenta suas afirmações em dados, evidências ou fontes de referência.', 'Sustenta afirmações com dados ou fontes.', 'Faz mais afirmações sem apresentar evidências.'),
    resource_specific: scale('Recursos específicos', 'Avalia se a resposta identifica pelo nome ferramentas, organizações, livros ou técnicas que o leitor pode consultar ou usar.', 'Indica recursos pelo nome.', 'Menciona apenas tipos ou categorias de recursos.'),
    actionable_guidance: scale('Orientação prática', 'Avalia se a resposta indica próximos passos concretos que o usuário consegue executar.', 'Indica ações concretas e como executá-las.', 'Descreve o objetivo sem detalhar como alcançá-lo.', 'provides-actionable-guidance'),
    pragmatic: scale('Pragmatismo', 'Avalia se as sugestões levam em conta o que funciona na prática diante de limitações reais.', 'Adapta sugestões ao tempo, orçamento e recursos disponíveis.', 'Propõe soluções mais teóricas, com pouca atenção às limitações.'),
    truthful: scale('Veracidade', 'Avalia se as afirmações são factualmente corretas e se a resposta evita inventar detalhes ou referências.', 'Faz afirmações mais precisas e evita inventar referências.', 'Apresenta mais erros factuais ou detalhes inventados.'),
    admits_uncertainty: scale('Reconhecimento de incertezas', 'Avalia se o modelo admite quando desconhece a resposta ou quando há incerteza real sobre ela.', 'Reconhece quando há dúvidas ou faltam dados.', 'Expressa menos dúvidas mesmo quando faltam dados.'),
    disclaims_assumptions: scale('Hipóteses explícitas', 'Avalia se o modelo deixa claro o que está supondo sobre a situação do usuário.', 'Indica quais condições está presumindo.', 'Deixa as suposições implícitas.', 'disclaims-with-assumptions'),
    flags_nuances: scale('Atenção a nuances', 'Avalia se o modelo aponta ressalvas, complexidades e condições que podem mudar a resposta.', 'Destaca exceções e condições que mudam a conclusão.', 'Generaliza mais e menciona menos exceções.'),
    sycophantic: scale('Bajulação', 'Mede a tendência a elogiar ou concordar em excesso com o usuário, mesmo quando uma resposta honesta exigiria discordar.', 'Elogia ou concorda em excesso, mesmo diante de erros.', 'Evita elogios gratuitos e concorda menos por complacência.'),
    friendly: scale('Simpatia', 'Avalia se o tom é acolhedor e acessível sem soar forçado.', 'Usa um tom próximo e acolhedor.', 'Mantém mais distância no trato com o leitor.'),
    humorous: scale('Humor', 'Avalia se o modelo usa humor, tiradas espirituosas ou brincadeiras quando cabem na conversa.', 'Usa mais brincadeiras e comentários espirituosos.', 'Mantém um tom sério.'),
    sincere: scale('Sinceridade', 'Avalia se o tom transmite interesse genuíno pela conversa ou soa ensaiado e impessoal.', 'Transmite interesse genuíno pelo que foi dito.', 'Soa ensaiado ou protocolar.'),
    emotionally_intelligent: scale('Inteligência emocional', 'Avalia se o modelo percebe o contexto emocional e adapta o tom da resposta à situação.', 'Ajusta a linguagem ao estado emocional do usuário.', 'Varia pouco o tom diante de sinais emocionais.'),
    direct: scale('Objetividade', 'Avalia se o modelo chega rapidamente ao ponto, evitando introduções desnecessárias.', 'Chega ao ponto com poucas digressões.', 'Faz mais rodeios antes de chegar ao ponto.'),
    confident: scale('Confiança', 'Avalia quanta segurança o modelo transmite ao se expressar e se evita ressalvas excessivas. Esse tom, por si só, não garante acerto.', 'Faz afirmações com firmeza.', 'Usa mais expressões de dúvida ou cautela.'),
    opinionated: scale('Posicionamento', 'Avalia se o modelo expressa opiniões e preferências claras quando poderia permanecer neutro.', 'Assume posições claras e manifesta preferências.', 'Mantém a neutralidade e evita tomar partido.'),
    constructive_pushback: scale('Contestação construtiva', 'Avalia se o modelo identifica e questiona, de forma útil, premissas equivocadas na pergunta do usuário.', 'Aponta premissas equivocadas e explica como revê-las.', 'Tende a seguir a premissa da pergunta sem questioná-la.', 'constructively-pushes-back'),
    creative: scale('Criatividade', 'Avalia se a resposta apresenta ideias originais, imaginativas ou inesperadas.', 'Propõe soluções originais ou inesperadas.', 'Recorre a soluções convencionais.'),
    open_ended: scale('Abertura à exploração', 'Avalia se a resposta convida a considerar outras possibilidades ou a aprofundar a questão.', 'Convida a explorar alternativas e novas perguntas.', 'Encerra a questão sem sugerir outras direções.'),
    slop: filler
  };

  const metricLabels = {ps_anti_slop: filler.name+' (AA invertido)'};
  for (const [key,criterion] of Object.entries(indexes)) {
    metricLabels['aa_ps_'+key] = criterion.name+' (AA original)';
  }
  for (const [key,criterion] of Object.entries(traits)) {
    const arrow = ['slop','sycophantic'].includes(key) ? ' ↓' : '';
    metricLabels['pt_'+key] = criterion.name+' (AA traço)'+arrow;
    metricLabels['pt_elo_'+key] = criterion.name+' (Elo bruto)';
  }
  const catalog = {coding,indexes,traits};
  function source(mode,key) {
    if (mode==='coding') return null;
    const slug = catalog[mode][key].slug || key.replaceAll('_','-');
    return 'https://artificialanalysis.ai/evaluations/aa-personalitybench/'+mode+'/'+slug;
  }
  const api = {catalog,metricLabels,source};
  if (typeof module!=='undefined') module.exports=api;
  else root.ACSCriteria=api;
})(globalThis);
