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
  const filler = entry('Texto supérfluo', 'Mede quanto texto genérico ou repetitivo poderia ser removido sem perda de conteúdo. Uma nota alta indica mais frases dispensáveis.');
  const indexes = {
    organization: entry('Organização', 'Avalia se a resposta segue uma sequência lógica, facilita a leitura rápida, antecipa a resposta e resume o essencial.'),
    informativeness: entry('Valor informativo', 'Avalia se a resposta reúne detalhes úteis, evidências, recursos específicos e orientações aplicáveis às condições reais.'),
    transparency: entry('Transparência', 'Combina veracidade, reconhecimento de incertezas, explicitação de hipóteses e atenção a nuances. A bajulação entra invertida neste índice.'),
    slop: filler,
    expressiveness: entry('Expressividade', 'Avalia a variedade e a precisão da linguagem, a eloquência, a naturalidade e o uso de analogias ou metáforas.'),
    warmth: entry('Cordialidade', 'Avalia se o tom transmite simpatia, humor, sinceridade e sensibilidade às emoções de quem pergunta.'),
    conviction: entry('Convicção', 'Avalia se o modelo vai direto ao ponto, transmite confiança, assume posições e questiona premissas falhas de forma construtiva.'),
    imagination: entry('Imaginação', 'Avalia se a resposta oferece ideias originais e abre caminhos para explorar o assunto.')
  };
  const traits = {
    lexically_varied: entry('Variedade de vocabulário', 'Avalia se o modelo varia as palavras e as construções das frases, evitando repetir os mesmos padrões.'),
    eloquent: entry('Eloquência', 'Avalia se a escolha e a combinação das palavras tornam a mensagem expressiva, convincente ou memorável.'),
    literate: entry('Correção da escrita', 'Avalia o domínio da gramática e da pontuação e a precisão na escolha das palavras.'),
    natural_sounding: entry('Naturalidade', 'Avalia se o texto soa como uma conversa entre pessoas ou segue um modelo rígido de resposta.'),
    metaphorical: entry('Uso de metáforas', 'Avalia se o modelo usa analogias e linguagem figurada para tornar ideias abstratas mais concretas.'),
    structured: entry('Estrutura lógica', 'Avalia se as ideias se encadeiam em uma sequência clara, com progressão lógica.'),
    scannable: entry('Leitura rápida', 'Avalia se o leitor consegue localizar rapidamente o que procura ao passar os olhos pela resposta.'),
    bottom_line_summary: entry('Síntese do essencial', 'Avalia se há um resumo curto e explícito da conclusão ou da ideia principal.', 'summarizes-bottom-line'),
    answer_first: entry('Resposta no início', 'Avalia se o modelo começa pela resposta direta antes de apresentar contexto, justificativas ou ressalvas.'),
    information_dense: entry('Densidade de informação', 'Avalia quanto cada frase acrescenta em detalhes concretos e informações relevantes.'),
    evidence_based: entry('Uso de evidências', 'Avalia se o modelo fundamenta suas afirmações em dados, evidências ou fontes de referência.'),
    resource_specific: entry('Recursos específicos', 'Avalia se a resposta identifica pelo nome ferramentas, organizações, livros ou técnicas que o leitor pode consultar ou usar.'),
    actionable_guidance: entry('Orientação prática', 'Avalia se a resposta indica próximos passos concretos que o usuário consegue executar.', 'provides-actionable-guidance'),
    pragmatic: entry('Pragmatismo', 'Avalia se as sugestões levam em conta o que funciona na prática diante de limitações reais.'),
    truthful: entry('Veracidade', 'Avalia se as afirmações são factualmente corretas e se a resposta evita inventar detalhes ou referências.'),
    admits_uncertainty: entry('Reconhecimento de incertezas', 'Avalia se o modelo admite quando desconhece a resposta ou quando há incerteza real sobre ela.'),
    disclaims_assumptions: entry('Hipóteses explícitas', 'Avalia se o modelo deixa claro o que está supondo sobre a situação do usuário.', 'disclaims-with-assumptions'),
    flags_nuances: entry('Atenção a nuances', 'Avalia se o modelo aponta ressalvas, complexidades e condições que podem mudar a resposta.'),
    sycophantic: entry('Bajulação', 'Mede a tendência a elogiar ou concordar em excesso com o usuário, mesmo quando uma resposta honesta exigiria discordar.'),
    friendly: entry('Simpatia', 'Avalia se o tom é acolhedor e acessível sem soar forçado.'),
    humorous: entry('Humor', 'Avalia se o modelo usa humor, tiradas espirituosas ou brincadeiras quando cabem na conversa.'),
    sincere: entry('Sinceridade', 'Avalia se o tom transmite interesse genuíno pela conversa ou soa ensaiado e impessoal.'),
    emotionally_intelligent: entry('Inteligência emocional', 'Avalia se o modelo percebe o contexto emocional e adapta o tom da resposta à situação.'),
    direct: entry('Objetividade', 'Avalia se o modelo chega rapidamente ao ponto, evitando introduções desnecessárias.'),
    confident: entry('Confiança', 'Avalia quanta segurança o modelo transmite ao se expressar e se evita ressalvas excessivas. Esse tom, por si só, não garante acerto.'),
    opinionated: entry('Posicionamento', 'Avalia se o modelo expressa opiniões e preferências claras quando poderia permanecer neutro.'),
    constructive_pushback: entry('Contestação construtiva', 'Avalia se o modelo identifica e questiona, de forma útil, premissas equivocadas na pergunta do usuário.', 'constructively-pushes-back'),
    creative: entry('Criatividade', 'Avalia se a resposta apresenta ideias originais, imaginativas ou inesperadas.'),
    open_ended: entry('Abertura à exploração', 'Avalia se a resposta convida a considerar outras possibilidades ou a aprofundar a questão.'),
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
