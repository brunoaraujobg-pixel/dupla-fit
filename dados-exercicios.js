/* Dupla Fit — "como fazer" de cada exercício: figuras e passos.
   Figuras e instruções base: free-exercise-db (github.com/yuhonas/free-exercise-db, licença The Unlicense = domínio público),
   traduzidas e resumidas para o português. Onde não há figura, o texto é do próprio Carga (marcado como fonte "carga").
   Orientação geral, não substitui um profissional: em caso de dor ou dúvida na postura, procure um instrutor. */
(function () {
  'use strict';
  const I = id => ['exercicios/' + id + '-0.jpg', 'exercicios/' + id + '-1.jpg'];
  const D = (id, passos, nota) => ({ img: I(id), passos, nota: nota || '', fonte: 'free-exercise-db' });
  const T = (passos, nota) => ({ img: [], passos, nota: nota || '', fonte: 'carga' });

  window.EXINFO = {
    /* ---- pernas ---- */
    agach: D('agach', [
      'Ajuste a barra no suporte na altura logo acima dos ombros. Entre embaixo dela e apoie nas costas, um pouco abaixo do pescoço.',
      'Segure a barra com as duas mãos, empurre com as pernas, endireite o tronco e tire a barra do suporte. Dê um passo para trás.',
      'Pés na largura dos ombros, pontas levemente para fora. Cabeça erguida e costas retas: essa é a posição inicial.',
      'Desça dobrando os joelhos e jogando o quadril para trás, mantendo as costas retas, até as coxas ficarem junto às panturrilhas. Inspire na descida.',
      'Suba empurrando o chão com o calcanhar ou o meio do pé, esticando as pernas e o quadril. Solte o ar na subida.'
    ], 'Faça dentro de um suporte (rack) de segurança.'),
    legpress: D('legpress', [
      'Sente na máquina e apoie os pés na plataforma, na largura dos ombros.',
      'Solte as travas de segurança e empurre a plataforma até esticar as pernas, sem travar os joelhos. Essa é a posição inicial.',
      'Inspire e desça devagar até as coxas e as pernas formarem cerca de 90 graus.',
      'Empurre principalmente com os calcanhares e volte à posição inicial soltando o ar.',
      'No fim, volte a travar a segurança da máquina antes de sair.'
    ]),
    goblet: D('goblet', [
      'Em pé, segure um peso junto ao peito, com as duas mãos. Essa é a posição inicial.',
      'Agache entre as pernas até as coxas encostarem nas panturrilhas, com peito e cabeça erguidos e costas retas.',
      'Embaixo, faça uma pausa e use os cotovelos para empurrar os joelhos para fora. Volte à posição inicial.'
    ], 'Na figura o peso é um kettlebell. Com um halter o movimento é o mesmo: segure o halter na vertical, junto ao peito.'),
    bulgaro: D('bulgaro', [
      'Fique em passo largo, com o pé de trás apoiado num banco e o da frente à frente do corpo.',
      'Segure um halter em cada mão, com os braços soltos ao lado do corpo. Essa é a posição inicial.',
      'Desça dobrando o joelho e o quadril, com a postura firme e o joelho da frente alinhado com o pé.',
      'Embaixo, empurre pelo calcanhar para esticar o joelho e o quadril e voltar. Faça todas as repetições e troque a perna.'
    ]),
    avanco: D('avanco', [
      'Em pé, com o tronco reto, segure um halter em cada mão ao lado do corpo.',
      'Dê um passo à frente (mais ou menos dois pés de distância) e desça o corpo mantendo o tronco ereto e o equilíbrio. Inspire na descida.',
      'Não deixe o joelho da frente passar da ponta do pé: a canela da frente fica na vertical.',
      'Empurre com o calcanhar da perna da frente e volte à posição inicial soltando o ar.',
      'Faça as repetições de um lado e depois repita com a outra perna.'
    ]),
    agachc: D('agachc', [
      'Pés na largura dos ombros. Se quiser, coloque as mãos atrás da cabeça.',
      'Dobre os joelhos e o quadril, jogando o quadril para trás.',
      'Desça até onde conseguir, com a cabeça e o peito erguidos e os joelhos abrindo para fora. Volte rápido à posição inicial.'
    ]),
    avancoc: D('avancoc', [
      'Em pé, pés na largura dos ombros e mãos na cintura.',
      'Dê um passo à frente e dobre os joelhos até o joelho de trás quase tocar o chão. Mantenha o tronco ereto e o joelho da frente sobre o pé.',
      'Empurre pelo calcanhar do pé da frente e estique os dois joelhos para subir.',
      'Dê o passo seguinte com a outra perna e repita, alternando.'
    ]),
    extensora: D('extensora', [
      'Sente na máquina com as pernas sob o apoio (logo acima dos pés) e segure nas barras laterais.',
      'Regule para que as pernas formem cerca de 90 graus. Se a máquina deixar o joelho passar da ponta dos pés, pare a descida em 90 graus.',
      'Estique as pernas ao máximo soltando o ar, sem tirar o corpo do banco. Segure 1 segundo.',
      'Volte devagar inspirando, sem passar dos 90 graus.'
    ]),
    parede: T([
      'Encoste as costas numa parede e afaste os pés um passo à frente, na largura dos ombros.',
      'Deslize para baixo até os joelhos ficarem dobrados em cerca de 90 graus, com as coxas paralelas ao chão.',
      'Mantenha as costas coladas na parede e os joelhos sobre os pés. Respire normalmente e segure o tempo indicado.',
      'Suba devagar deslizando pela parede.'
    ], 'Não há figura para este exercício.'),

    /* ---- posterior e glúteos ---- */
    stiff: D('stiff', [
      'Segure a barra com as palmas para baixo. Com carga alta, talvez precise de munhequeira.',
      'Em pé, tronco reto, pés na largura dos ombros (ou mais juntos) e joelhos levemente dobrados. Essa é a posição inicial.',
      'Sem mexer os joelhos, desça a barra por cima dos pés dobrando o quadril, com as costas retas, até sentir o alongamento atrás da coxa. Inspire.',
      'Suba esticando o quadril, até ficar em pé de novo, soltando o ar.'
    ]),
    stiffh: D('stiffh', [
      'Segure um halter em cada mão, ao lado do corpo, com os braços esticados.',
      'Em pé, tronco reto, pés na largura dos ombros (ou mais juntos) e joelhos levemente dobrados.',
      'Sem mexer os joelhos, desça os halteres por cima dos pés dobrando o quadril, com as costas retas, até sentir o alongamento atrás da coxa.',
      'Suba esticando o quadril e o tronco até a posição inicial.'
    ]),
    stiffc: T([
      'Em pé, apoie o peso do corpo numa perna só, com o joelho levemente dobrado.',
      'Incline o tronco para a frente dobrando o quadril, com as costas retas, enquanto a outra perna sobe para trás para equilibrar.',
      'Desça até sentir o alongamento atrás da coxa da perna de apoio. Se precisar, encoste os dedos numa cadeira para se equilibrar.',
      'Volte para a posição inicial contraindo o glúteo e a parte de trás da coxa. Faça todas as repetições e troque a perna.'
    ], 'Não há figura para este exercício.'),
    flexora: D('flexora', [
      'Ajuste a máquina à sua altura e deite de bruços, com o apoio na parte de trás das pernas, poucos centímetros abaixo da panturrilha.',
      'Com o tronco apoiado no banco, pernas esticadas e mãos nas alças laterais. Essa é a posição inicial.',
      'Solte o ar e dobre as pernas o máximo possível, sem levantar as coxas do banco. Segure 1 segundo.',
      'Inspire e volte devagar à posição inicial.'
    ]),
    flextoalha: T([
      'Deite de costas num piso liso, com os calcanhares sobre uma toalha (ou deslizante) e os joelhos dobrados. Suba o quadril.',
      'Mantendo o quadril alto, deslize os calcanhares para longe do corpo, esticando as pernas.',
      'Puxe os calcanhares de volta, dobrando os joelhos, contraindo a parte de trás da coxa.',
      'Mantenha o quadril elevado durante todas as repetições.'
    ], 'Não há figura para este exercício.'),
    hipthrust: D('hipthrust', [
      'Sente no chão com um banco logo atrás de você e uma barra com carga sobre as pernas. Uma almofada na barra ajuda a diminuir o desconforto.',
      'Role a barra até ficar sobre o quadril e apoie as costas no banco, com as omoplatas perto da borda de cima.',
      'Empurre pelos pés e suba o quadril na vertical, empurrando a barra. O peso fica nas omoplatas e nos pés.',
      'Suba o máximo que conseguir e volte à posição inicial controlando a descida.'
    ]),
    hipthrusth: T([
      'Sente no chão com as costas apoiadas na borda de um banco e um halter sobre o quadril, segurado com as duas mãos.',
      'Pés apoiados no chão, joelhos dobrados. As omoplatas ficam encostadas no banco.',
      'Empurre pelos pés e suba o quadril até o tronco e as coxas ficarem alinhados. Contraia o glúteo no topo.',
      'Desça com controle, sem encostar o quadril no chão, e repita.'
    ], 'Não há figura para este exercício (a versão da figura do banco de dados é com barra).'),
    sumo: D('sumo', [
      'Segure um halter pela ponta, com as duas mãos, e fique em pé com as pernas mais afastadas que a largura dos ombros e os joelhos levemente dobrados.',
      'As pontas dos pés ficam viradas para fora, e os braços ficam parados durante o exercício. Essa é a posição inicial.',
      'Dobre os joelhos e desça devagar até as coxas ficarem paralelas ao chão, inspirando.',
      'Empurre principalmente com os calcanhares para voltar, soltando o ar.'
    ]),
    ponte: D('ponte', [
      'Deite de costas no chão, com os braços ao lado do corpo e os joelhos dobrados. Pés afastados na largura dos ombros.',
      'Empurrando principalmente pelos calcanhares, levante o quadril do chão, mantendo as costas retas. Solte o ar e segure 1 segundo no alto.',
      'Volte devagar à posição inicial, inspirando.'
    ]),
    ponteuni: D('ponteuni', [
      'Deite no chão com os pés apoiados e os joelhos dobrados.',
      'Levante uma perna do chão, puxando o joelho em direção ao peito. Essa é a posição inicial.',
      'Empurre pelo calcanhar do pé apoiado e suba o quadril, tirando o glúteo do chão.',
      'Suba o máximo possível, pare um instante e volte. Faça todas as repetições e troque a perna.'
    ]),
    abdutora: D('abdutora', [
      'Sente na máquina abdutora, escolha uma carga confortável e segure as alças dos lados. Da cintura para cima o corpo fica parado.',
      'Empurre as pernas para os lados, afastando uma da outra, soltando o ar.',
      'Sinta a contração por 1 segundo e volte devagar, inspirando.',
      'Mantenha o tronco parado para evitar lesão.'
    ]),
    coice: D('coice', [
      'Fique de joelhos no chão ou num colchonete, apoiado nas mãos (na largura dos ombros), com os joelhos dobrados em 90 graus. Olhe para a frente.',
      'Solte o ar e levante uma perna até a coxa ficar alinhada com as costas, mantendo o joelho dobrado em 90 graus. Contraia o glúteo e segure 1 segundo.',
      'Volte inspirando e repita com a outra perna.',
      'Continue alternando as pernas até completar as repetições.'
    ]),
    abdlado: T([
      'Deite de lado, com a perna de baixo dobrada para apoio e a de cima esticada, alinhada com o corpo.',
      'Levante a perna de cima, mantendo o joelho esticado e o pé apontando para a frente, até uns 45 graus, sem girar o quadril.',
      'Segure 1 segundo e desça devagar, sem encostar a perna de volta.',
      'Faça todas as repetições e troque de lado.'
    ], 'Não há figura para este exercício.'),
    panturrilha: D('panturrilha', [
      'Ajuste o apoio da máquina à sua altura e coloque os ombros sob as almofadas. Os pés ficam de frente, com a ponta dos pés no degrau e os calcanhares para fora.',
      'Estique quadril e joelhos até ficar em pé. Os joelhos ficam levemente dobrados, nunca travados.',
      'Levante os calcanhares o máximo possível, soltando o ar, sem dobrar os joelhos. Segure 1 segundo no alto.',
      'Desça devagar, inspirando, até alongar a panturrilha.'
    ], 'Na figura é em máquina. Sem máquina, faça em pé na beirada de um degrau, segurando halteres ou só com o peso do corpo.'),

    /* ---- peito ---- */
    supino: D('supino', [
      'Deite num banco reto. Com pegada média (cotovelos formando 90 graus no meio do movimento), tire a barra do suporte e segure-a esticada sobre você.',
      'Inspire e desça devagar até a barra tocar o meio do peito.',
      'Faça uma breve pausa e empurre a barra de volta, soltando o ar. Aperte o peito no alto e repita.',
      'Descer deve levar cerca do dobro do tempo de subir. Ao terminar, recoloque a barra no suporte.'
    ]),
    supinoh: D('supinoh', [
      'Deite num banco reto com um halter em cada mão sobre as coxas, palmas viradas uma para a outra.',
      'Use as coxas para ajudar a levantar os halteres, um de cada vez, até a largura dos ombros.',
      'Gire os punhos para a frente: os halteres ficam ao lado do peito, com o braço e o antebraço formando 90 graus. Essa é a posição inicial.',
      'Solte o ar e empurre os halteres para cima com o peito, esticando os braços. Segure 1 segundo e desça devagar.'
    ]),
    supinoinc: D('supinoinc', [
      'Deite num banco inclinado com um halter em cada mão sobre as coxas, palmas viradas uma para a outra.',
      'Use as coxas para ajudar a levantar os halteres, um de cada vez, até a largura dos ombros.',
      'Gire os punhos para a frente, com as palmas viradas para longe de você. Essa é a posição inicial.',
      'Solte o ar e empurre os halteres para cima com o peito. Segure 1 segundo e desça devagar, com controle.',
      'No fim, apoie os halteres nas coxas e depois no chão: é o jeito mais seguro de soltar.'
    ]),
    peck: D('peck', [
      'Sente na máquina com as costas totalmente apoiadas no encosto.',
      'Segure as alças. Os braços ficam na altura dos ombros, paralelos ao chão (ajuste o banco). Essa é a posição inicial.',
      'Una as alças devagar, apertando o peito no meio, soltando o ar. Segure 1 segundo.',
      'Volte devagar, inspirando, até o peito alongar completamente.'
    ]),
    crucifixo: D('crucifixo', [
      'Deite num banco reto com um halter em cada mão, palmas viradas uma para a outra.',
      'Levante os halteres como se fosse empurrar, mas pare antes de travar os cotovelos. Essa é a posição inicial.',
      'Com os cotovelos levemente dobrados, abra os braços para os lados em um arco amplo, até sentir o alongamento no peito. Inspire.',
      'Volte pelo mesmo arco, apertando o peito e soltando o ar. Segure 1 segundo e repita.',
      'O movimento acontece só nos ombros: os braços ficam na mesma posição.'
    ]),
    flexao: D('flexao', [
      'Deite de bruços no chão e apoie as mãos afastadas, com os braços esticados segurando o tronco.',
      'Desça até o peito quase tocar o chão, inspirando.',
      'Solte o ar e empurre o corpo para cima, apertando o peito.',
      'Pare um instante no alto e repita.'
    ], 'Se for difícil, apoie os joelhos no chão.'),
    flexaoelev: D('flexaoelev', [
      'Deite de bruços e apoie as mãos afastadas, com os braços esticados.',
      'Coloque os dedos dos pés sobre um banco. Quanto mais alto o banco, mais difícil o exercício.',
      'Desça até o peito quase tocar o chão, inspirando.',
      'Empurre com o peito para voltar, apertando e soltando o ar. Pare 1 segundo e repita.'
    ]),
    flexaoaberta: D('flexaoaberta', [
      'Com as mãos bem afastadas, apoie o corpo nos dedos dos pés e nas mãos, em posição de prancha. Cotovelos esticados e corpo reto, sem deixar o quadril cair.',
      'Dobre os cotovelos e leve o peito em direção ao chão, inspirando.',
      'Empurre o corpo para cima com o peito, esticando os cotovelos e soltando o ar.',
      'Pare um instante no alto e repita.'
    ]),

    /* ---- costas ---- */
    puxada: D('puxada', [
      'Sente na máquina com uma barra larga presa à polia alta. Ajuste o apoio dos joelhos à sua altura, para o corpo não subir.',
      'Segure a barra com as palmas para a frente, mãos mais afastadas que os ombros.',
      'Incline o tronco para trás uns 30 graus, com a lombar curvada naturalmente e o peito para fora. Essa é a posição inicial.',
      'Solte o ar e puxe a barra até o alto do peito, levando os ombros e os braços para baixo e para trás. Só os braços se movem; o antebraço só segura a barra.',
      'Aperte as costas por 1 segundo e suba a barra devagar, inspirando, até esticar os braços.'
    ]),
    remadabaixa: D('remadabaixa', [
      'Na máquina de remada baixa com pegada em V, sente e apoie os pés na plataforma, com os joelhos levemente dobrados.',
      'Incline o tronco mantendo a coluna alinhada e segure a pegada.',
      'Traga o tronco para trás até ficar a 90 graus com as pernas, com as costas levemente arqueadas e o peito para fora. Essa é a posição inicial.',
      'Com o tronco parado, puxe as alças em direção ao abdômen, com os cotovelos junto ao corpo, soltando o ar. Aperte as costas por 1 segundo.',
      'Volte devagar, inspirando.'
    ]),
    serrote: D('serrote', [
      'Fique ao lado de um banco, com um halter no chão.',
      'Apoie o joelho e a mão de um lado no banco, incline o tronco até ficar paralelo ao chão e segure o halter com a outra mão, com a palma virada para o corpo e a lombar reta.',
      'Puxe o halter reto para cima, até a lateral do peito, com o cotovelo junto ao corpo e o tronco parado. Solte o ar e aperte as costas.',
      'Desça o halter na vertical inspirando. A força vem das costas, não do braço.',
      'Faça as repetições e troque de lado.'
    ]),
    remadah: D('remadah', [
      'Com um halter em cada mão (palmas viradas para o corpo), dobre levemente os joelhos e incline o tronco para a frente pelo quadril, mantendo as costas retas, quase paralelas ao chão. Mantenha a cabeça erguida.',
      'Os halteres ficam pendurados à sua frente, com os braços na vertical. Essa é a posição inicial.',
      'Com o tronco parado, puxe os halteres para as laterais do corpo, soltando o ar, com os cotovelos junto ao corpo. Aperte as costas por 1 segundo.',
      'Desça devagar, inspirando, e repita.'
    ]),
    remadacurv: D('remadacurv', [
      'Segure a barra com as palmas para baixo, dobre levemente os joelhos e incline o tronco para a frente pelo quadril, com as costas retas, quase paralelas ao chão. Cabeça erguida.',
      'A barra fica pendurada à sua frente, com os braços na vertical. Essa é a posição inicial.',
      'Com o tronco parado, solte o ar e puxe a barra em direção ao corpo, com os cotovelos junto ao tronco. Aperte as costas por um instante.',
      'Inspire e desça a barra devagar. Repita.'
    ]),
    remadainv: D('remadainv', [
      'Posicione uma barra num suporte na altura da cintura (pode ser uma Smith).',
      'Segure a barra com as mãos mais afastadas que os ombros e fique pendurado embaixo dela, com o corpo reto, os calcanhares no chão e os braços esticados. Essa é a posição inicial.',
      'Dobre os cotovelos e puxe o peito em direção à barra, juntando as omoplatas.',
      'Pare no alto por um instante e volte à posição inicial. Repita.'
    ]),
    remadasup: T([
      'Deite de costas embaixo de uma mesa firme (ou de uma barra baixa) e segure a borda com as palmas viradas para você, mãos na largura dos ombros.',
      'Estique o corpo, com os calcanhares no chão e os braços esticados.',
      'Dobre os cotovelos e puxe o peito em direção à borda, juntando as omoplatas e mantendo o corpo reto.',
      'Desça devagar até esticar os braços e repita.'
    ], 'Use uma mesa bem firme, que não escorregue nem vire. Não há figura para este exercício.'),
    pulldown: D('pulldown', [
      'Segure a barra larga da polia alta com as palmas para baixo e mãos mais afastadas que os ombros. Dê uns dois passos para trás.',
      'Incline o tronco para a frente uns 30 graus, com os braços esticados à frente e os cotovelos levemente dobrados. Contraia as costas: essa é a posição inicial.',
      'Mantendo os braços retos, puxe a barra para baixo contraindo as costas, até as mãos ficarem ao lado das coxas. Solte o ar.',
      'Volte devagar, mantendo os braços retos, inspirando. Repita.'
    ]),
    superman: D('superman', [
      'Deite de bruços no chão ou num colchonete, com os braços esticados à frente. Essa é a posição inicial.',
      'Levante ao mesmo tempo os braços, as pernas e o peito do chão e segure 2 segundos, contraindo a lombar. Solte o ar.',
      'Desça devagar os braços, as pernas e o peito, inspirando.',
      'Repita.'
    ]),

    /* ---- ombros ---- */
    desenv: D('desenv', [
      'Sente num banco com encosto, com um halter em cada mão, apoiados nas coxas.',
      'Levante os halteres até a altura dos ombros, um de cada vez, usando as coxas como impulso.',
      'Gire os punhos para as palmas ficarem viradas para a frente. Essa é a posição inicial.',
      'Solte o ar e empurre os halteres para cima até se encontrarem no alto.',
      'Pare um instante e desça devagar, inspirando. Repita.'
    ]),
    elevlat: D('elevlat', [
      'Em pé, com o tronco reto, segure um halter em cada mão ao lado do corpo, com as palmas viradas para você. Essa é a posição inicial.',
      'Sem balançar o tronco, levante os halteres para os lados, com os cotovelos levemente dobrados e as mãos um pouco inclinadas para a frente, como se derramasse água de um copo.',
      'Suba até os braços ficarem paralelos ao chão, soltando o ar, e pare 1 segundo no alto.',
      'Desça devagar, inspirando. Repita.'
    ]),
    elevlatc: D('elevlat', [
      'Em pé, com o tronco reto, segure uma garrafa de água (ou outro peso leve) em cada mão ao lado do corpo.',
      'Sem balançar o tronco, levante as garrafas para os lados, com os cotovelos levemente dobrados, até os braços ficarem paralelos ao chão. Solte o ar e pare 1 segundo no alto.',
      'Desça devagar, inspirando. Repita.'
    ], 'A figura mostra halteres. Com garrafas de água o movimento é o mesmo.'),
    facepull: D('facepull', [
      'De frente para uma polia alta com uma corda (ou duas alças), puxe o peso direto em direção ao rosto.',
      'Ao puxar, abra as mãos, separando-as. Mantenha os braços na altura dos ombros, paralelos ao chão.',
      'Volte devagar e repita, sem balançar o tronco.'
    ]),
    pike: T([
      'Apoie as mãos e os pés no chão e suba o quadril, formando um V invertido, com as pernas e os braços esticados.',
      'Dobre os cotovelos e leve a cabeça em direção ao chão, entre as mãos, com o quadril alto.',
      'Empurre o chão e estique os cotovelos para voltar.',
      'Mantenha o quadril alto durante todo o exercício. Quanto mais próximos os pés das mãos, mais difícil.'
    ], 'Não há figura para este exercício.'),

    /* ---- braços ---- */
    roscad: D('roscad', [
      'Em pé, com a coluna reta, segure um halter em cada mão com os braços esticados. Mantenha os cotovelos junto ao tronco e vire as palmas para a frente. Essa é a posição inicial.',
      'Com os braços parados, solte o ar e dobre os cotovelos levantando os halteres, contraindo o bíceps, até a altura dos ombros.',
      'Pare um instante, apertando o bíceps.',
      'Inspire e desça devagar. Repita.'
    ]),
    roscam: D('roscam', [
      'Em pé, com o tronco reto, segure um halter em cada mão, com os braços esticados e os cotovelos junto ao corpo.',
      'As palmas ficam viradas para o corpo. Essa é a posição inicial.',
      'Com o braço parado, solte o ar e dobre o cotovelo levantando o halter, contraindo o bíceps, até a altura do ombro. Só o antebraço se move.',
      'Inspire e desça devagar. Repita.'
    ]),
    roscat: T([
      'Sente com a toalha passada atrás de um dos pés (ou segure a toalha com as duas mãos) e faça resistência com a outra mão.',
      'Com o cotovelo junto ao corpo, dobre o braço contra a resistência da toalha, contraindo o bíceps.',
      'Pare um instante e desça devagar, mantendo a tensão.',
      'Repita e troque o braço.'
    ], 'Exercício com resistência manual. Não há figura.'),
    tricorda: D('tricorda', [
      'Prenda uma corda numa polia alta e segure com as palmas viradas uma para a outra.',
      'Em pé, com o tronco reto e levemente inclinado para a frente, traga os braços junto ao corpo, na vertical. Os antebraços apontam para a polia, segurando a corda. Essa é a posição inicial.',
      'Use o tríceps para puxar a corda para baixo, levando cada lado da corda até a lateral das coxas, até esticar os braços. Solte o ar.',
      'Os braços ficam parados ao lado do tronco: só os antebraços se movem.',
      'Segure 1 segundo e suba devagar, inspirando. Repita.'
    ]),
    tricfranc: D('tricfranc', [
      'Em pé, pés na largura dos ombros, segure um halter com as duas mãos e levante-o sobre a cabeça, esticando os braços.',
      'O peso fica apoiado nas palmas, com os polegares em volta. Essa é a posição inicial.',
      'Com os braços junto à cabeça e os cotovelos para a frente, desça o halter em um semicírculo atrás da cabeça, até os antebraços tocarem os bíceps. Inspire.',
      'Volte à posição inicial usando o tríceps, soltando o ar. Os braços ficam parados; só os antebraços se movem.',
      'Repita.'
    ]),
    mergulho: D('mergulho', [
      'Posicione um banco atrás de você. De costas para ele, segure a borda com as mãos esticadas, na largura dos ombros.',
      'Pernas esticadas à frente. Essa é a posição inicial.',
      'Desça devagar, inspirando, dobrando os cotovelos até o braço e o antebraço formarem um ângulo um pouco menor que 90 graus. Mantenha os cotovelos o mais junto possível do corpo.',
      'Use o tríceps para subir o tronco e voltar à posição inicial. Repita.'
    ]),
    flexaodiam: D('flexaodiam', [
      'Deite de bruços no chão e coloque as mãos mais juntas que a largura dos ombros, segurando o tronco com os braços esticados.',
      'Desça até o peito quase tocar o chão, inspirando.',
      'Use o tríceps e parte do peito para empurrar o corpo para cima, soltando o ar.',
      'Pare 1 segundo no alto e repita.'
    ], 'Se for difícil, apoie os joelhos no chão.'),

    /* ---- abdômen e cardio ---- */
    prancha: D('prancha', [
      'Deite de bruços e apoie o corpo nos dedos dos pés e nos antebraços. Os cotovelos ficam dobrados, logo abaixo dos ombros.',
      'Mantenha o corpo reto o tempo todo e segure a posição pelo tempo indicado.',
      'Para dificultar, levante um braço ou uma perna.'
    ], 'Não deixe o quadril cair nem subir demais.'),
    abdinfra: D('abdinfra', [
      'Deite de costas num banco, com as pernas esticadas à frente, para fora da ponta.',
      'Coloque as mãos sob o glúteo (palmas para baixo) ou segure nas laterais do banco. Essa é a posição inicial.',
      'Mantendo as pernas esticadas, com os joelhos levemente dobrados, levante-as até formarem 90 graus com o chão. Solte o ar e segure 1 segundo no alto.',
      'Inspire e desça as pernas devagar até a posição inicial.'
    ], 'Pode ser feito no chão, com as mãos sob o glúteo.'),
    crunch: D('crunch', [
      'Deite de costas com os pés apoiados no chão (ou sobre um banco, com os joelhos dobrados em 90 graus).',
      'Coloque as mãos de leve ao lado da cabeça, com os cotovelos para dentro. Não entrelace os dedos atrás da cabeça.',
      'Pressione a lombar contra o chão e comece a tirar os ombros do chão.',
      'Continue contraindo o abdômen e soltando o ar. Os ombros sobem só uns 10 centímetros e a lombar fica no chão. Segure 1 segundo no alto.',
      'Desça devagar, inspirando. Evite usar impulso.'
    ]),
    abdpolia: D('abdpolia', [
      'Ajoelhe embaixo de uma polia alta com uma corda.',
      'Segure a corda e leve as mãos para junto do rosto.',
      'Dobre levemente o quadril e deixe o peso arquear a lombar. Essa é a posição inicial.',
      'Com o quadril parado, dobre a cintura contraindo o abdômen, levando os cotovelos em direção ao meio das coxas. Solte o ar e segure 1 segundo.',
      'Volte devagar, inspirando, mantendo a tensão no abdômen.',
      'Não use uma carga tão pesada que a lombar faça o trabalho.'
    ]),
    esteira: T([
      'Aqueça 2 a 3 minutos em ritmo leve.',
      'Alterne períodos de esforço forte (cerca de 30 a 60 segundos, em que você consegue falar só poucas palavras) com períodos leves de recuperação (cerca de 1 a 2 minutos).',
      'Repita os ciclos até completar o tempo indicado e termine com 2 minutos mais leves.',
      'Se sentir tontura, dor no peito ou falta de ar incomum, pare e procure orientação médica.'
    ], 'Pode ser esteira, bicicleta ou elíptico. Não há figura.'),
    polichinelo: T([
      'Em pé, com os pés juntos e os braços ao lado do corpo.',
      'Salte abrindo as pernas e levantando os braços acima da cabeça, depois salte de volta para a posição inicial.',
      'Faça 30 segundos em ritmo forte e 30 segundos em ritmo leve (ou corrida parada), alternando até completar o tempo indicado.',
      'Se tiver problema no joelho ou na coluna, troque por marcha elevando os joelhos, sem salto.'
    ], 'Não há figura para este exercício.')
  };
  /* lista das figuras (usada pelo modo offline) */
  window.EXIMGS = [
    'exercicios/abdinfra-0.jpg',
    'exercicios/abdinfra-1.jpg',
    'exercicios/abdpolia-0.jpg',
    'exercicios/abdpolia-1.jpg',
    'exercicios/abdutora-0.jpg',
    'exercicios/abdutora-1.jpg',
    'exercicios/agach-0.jpg',
    'exercicios/agach-1.jpg',
    'exercicios/agachc-0.jpg',
    'exercicios/agachc-1.jpg',
    'exercicios/avanco-0.jpg',
    'exercicios/avanco-1.jpg',
    'exercicios/avancoc-0.jpg',
    'exercicios/avancoc-1.jpg',
    'exercicios/bulgaro-0.jpg',
    'exercicios/bulgaro-1.jpg',
    'exercicios/coice-0.jpg',
    'exercicios/coice-1.jpg',
    'exercicios/crucifixo-0.jpg',
    'exercicios/crucifixo-1.jpg',
    'exercicios/crunch-0.jpg',
    'exercicios/crunch-1.jpg',
    'exercicios/desenv-0.jpg',
    'exercicios/desenv-1.jpg',
    'exercicios/elevlat-0.jpg',
    'exercicios/elevlat-1.jpg',
    'exercicios/extensora-0.jpg',
    'exercicios/extensora-1.jpg',
    'exercicios/facepull-0.jpg',
    'exercicios/facepull-1.jpg',
    'exercicios/flexao-0.jpg',
    'exercicios/flexao-1.jpg',
    'exercicios/flexaoaberta-0.jpg',
    'exercicios/flexaoaberta-1.jpg',
    'exercicios/flexaodiam-0.jpg',
    'exercicios/flexaodiam-1.jpg',
    'exercicios/flexaoelev-0.jpg',
    'exercicios/flexaoelev-1.jpg',
    'exercicios/flexora-0.jpg',
    'exercicios/flexora-1.jpg',
    'exercicios/goblet-0.jpg',
    'exercicios/goblet-1.jpg',
    'exercicios/hipthrust-0.jpg',
    'exercicios/hipthrust-1.jpg',
    'exercicios/legpress-0.jpg',
    'exercicios/legpress-1.jpg',
    'exercicios/mergulho-0.jpg',
    'exercicios/mergulho-1.jpg',
    'exercicios/panturrilha-0.jpg',
    'exercicios/panturrilha-1.jpg',
    'exercicios/peck-0.jpg',
    'exercicios/peck-1.jpg',
    'exercicios/ponte-0.jpg',
    'exercicios/ponte-1.jpg',
    'exercicios/ponteuni-0.jpg',
    'exercicios/ponteuni-1.jpg',
    'exercicios/prancha-0.jpg',
    'exercicios/prancha-1.jpg',
    'exercicios/pulldown-0.jpg',
    'exercicios/pulldown-1.jpg',
    'exercicios/puxada-0.jpg',
    'exercicios/puxada-1.jpg',
    'exercicios/remadabaixa-0.jpg',
    'exercicios/remadabaixa-1.jpg',
    'exercicios/remadacurv-0.jpg',
    'exercicios/remadacurv-1.jpg',
    'exercicios/remadah-0.jpg',
    'exercicios/remadah-1.jpg',
    'exercicios/remadainv-0.jpg',
    'exercicios/remadainv-1.jpg',
    'exercicios/roscad-0.jpg',
    'exercicios/roscad-1.jpg',
    'exercicios/roscam-0.jpg',
    'exercicios/roscam-1.jpg',
    'exercicios/serrote-0.jpg',
    'exercicios/serrote-1.jpg',
    'exercicios/stiff-0.jpg',
    'exercicios/stiff-1.jpg',
    'exercicios/stiffh-0.jpg',
    'exercicios/stiffh-1.jpg',
    'exercicios/sumo-0.jpg',
    'exercicios/sumo-1.jpg',
    'exercicios/superman-0.jpg',
    'exercicios/superman-1.jpg',
    'exercicios/supino-0.jpg',
    'exercicios/supino-1.jpg',
    'exercicios/supinoh-0.jpg',
    'exercicios/supinoh-1.jpg',
    'exercicios/supinoinc-0.jpg',
    'exercicios/supinoinc-1.jpg',
    'exercicios/tricfranc-0.jpg',
    'exercicios/tricfranc-1.jpg',
    'exercicios/tricorda-0.jpg',
    'exercicios/tricorda-1.jpg'
  ];
})();
