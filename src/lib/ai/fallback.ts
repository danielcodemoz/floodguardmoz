import type { Locale } from "@/lib/i18n";

function formatReply(body: string): string {
  const normalized = body.trim();
  if (normalized.includes("SUMMARY:") && normalized.includes("WHAT TO DO NOW:")) return `${normalized}\n`;
  return normalized;
}

export function cannedAssistantReply(locale: Locale, userMessage: string): string {
  const msg = userMessage.toLowerCase();

  const packs: Record<Locale, Record<"risk" | "flood" | "blackout" | "shelter" | "default", string>> = {
    en: {
      risk: `SUMMARY:\nThe practice model blends rainfall and river hints to show a rehearsed risk band — not official government data.\n\nWHAT TO DO NOW:\n- Take a photo of important documents and medicines on a high shelf.\n- Agree on two meeting points with your household (home + away).\n- Charge phones and radios when power is available.\n\nWHEN TO SEEK HELP:\nIf water is rising near your door, power lines are touching water, or breathing is difficult — move to higher ground and call local emergency numbers or use SOS.`,
      flood: `SUMMARY:\nFlooding is dangerous because moving water can hide holes and downed lines.\n\nWHAT TO DO NOW:\n- Move to the highest safe floor; avoid crossing ankle-deep flow.\n- Turn off power at the breaker only if you can stay dry.\n- Tell your family group in FloodGuard that you are relocating.\n\nWHEN TO SEEK HELP:\nUse SOS if someone is trapped or a child/elder cannot move quickly.`,
      blackout: `SUMMARY:\nOutage timing in this app is illustrative for drills — confirm with neighbours and official updates.\n\nWHAT TO DO NOW:\n- Keep fridges closed; unplug sensitive appliances when fluctuations return.\n- Use battery lights; never run generators indoors.\n- Check on neighbours who rely on medical devices.\n\nWHEN TO SEEK HELP:\nSeek urgent support for medical equipment failure or extreme heat without ventilation.`,
      shelter: `SUMMARY:\nShelters listed here support rehearsal planning; always follow ward leaders during real events.\n\nWHAT TO DO NOW:\n- Pack ID copies, water, dry food, blankets, and hygiene items.\n- Note the route before you leave; avoid flooded roads.\n- Update your Family check-in status when you arrive.\n\nWHEN TO SEEK HELP:\nIf transport is impossible or someone is injured, call local responders or SOS.`,
      default: `SUMMARY:\nI outline simple safety steps for Mozambique families using plain language.\n\nWHAT TO DO NOW:\n- Describe what you see (flood, winds, sparks, injuries).\n- Mention your district or ward if you know it.\n- Follow any official radio instructions first.\n\nWHEN TO SEEK HELP:\nIf there is immediate danger, call local responders and use SOS inside the app.`,
    },
    pt: {
      risk: `SUMMARY:\nO índice aqui é apenas de ensaio — confirme sempre com autoridades locais e rádio oficial.\n\nWHAT TO DO NOW:\n- Tire fotos rápidas de documentos e medicamentos em lugar alto.\n- Combine dois pontos de encontro com a família.\n- Carregue telemóveis e rádios quando houver energia.\n\nWHEN TO SEEK HELP:\nSe a água chegar à porta, houver fios na água ou falta de ar, suba para terreno seguro e ligue emergência ou use SOS.`,
      flood: `SUMMARY:\nA água em movimento esconde buracos e eletricidade perigosa.\n\nWHAT TO DO NOW:\n- Vá para o andar mais alto seguro; não atravesse água acima do tornozelo.\n- Desligue a energia no quadro só se estiver seco.\n- Avise o grupo Família na app que está a deslocar-se.\n\nWHEN TO SEEK HELP:\nUse SOS se alguém estiver preso ou não conseguir mover-se rápido.`,
      blackout: `SUMMARY:\nOs tempos de reposição aqui são ilustrativos — confirme com vizinhos e informação oficial.\n\nWHAT TO DO NOW:\n- Mantenha frigoríficos fechados; desligue aparelhos sensíveis antes da energia voltar.\n- Use lanternas a pilhas; nunca geradores dentro de casa.\n- Veja vizinhos com equipamentos médicos.\n\nWHEN TO SEEK HELP:\nPeça ajuda urgente se houver equipamento médico parado ou calor extremo sem ventilação.`,
      shelter: `SUMMARY:\nOs abrigos servem para planeamento de ensaio; em emergência real siga líderes locais.\n\nWHAT TO DO NOW:\n- Leve cópias de ID, água, comida seca, cobertores e higiene.\n- Planeie o caminho antes de sair; evite estradas alagadas.\n- Atualize o estado na área Família ao chegar.\n\nWHEN TO SEEK HELP:\nSe não houver transporte ou alguém estiver ferido, contacte socorros ou SOS.`,
      default: `SUMMARY:\nSou o assistente FloodGuard com respostas curtas para famílias moçambicanas.\n\nWHAT TO DO NOW:\n- Explique o que vê (cheia, vento, faíscas, ferimentos).\n- Diga o distrito/bairro se souber.\n- Siga primeiro instruções oficiais na rádio.\n\nWHEN TO SEEK HELP:\nSe houver perigo imediato, ligue emergência e use SOS na app.`,
    },
    ch: {
      risk: `SUMMARY:\nNamba leyi yi dyondzela ntsena — tlhela u landzela vathori ni rediyo.\n\nWHAT TO DO NOW:\n- Tisa swipeji ni miehleketo emabove.\n- Hlanganisa mindzilelo yo hlangana hi mbira.\n- Chaja foni loko ku na koriente.\n\nWHEN TO SEEK HELP:\nLoko matsi yi famba emahlweni, kumbe ku na buhluri, famba emabove u ringa vakokwani kumbe SOS.`,
      flood: `SUMMARY:\nMetsi yo famba yi tika naswona yi nga tumbeta mindzilelo.\n\nWHAT TO DO NOW:\n- Yiva emabove loko ku sirheleleke.\n- U nga tluli mvula yo tika emigodini.\n- Tsundzuxa mbira leswaku u famba.\n\nWHEN TO SEEK HELP:\nTirhisa SOS loko munhu a tshama eka ndhawu yo tika.`,
      blackout: `SUMMARY:\nNkarhi wo pfuka vuhleri i timhaka to dyondzela — kuma vuxokoxoko eka vathori.\n\nWHAT TO DO NOW:\n- Vala vuhladzanyi bya mielo; hlayisa switch loko energi yi vuya.\n- Tirhisa tafula yo etela; u nga pfuxi generator endzeni.\n\nWHEN TO SEEK HELP:\nLoko ku na xipfukolo xa rihanyo, rhuma vakokwani.`,
      shelter: `SUMMARY:\nTindhawu ta ku pfuxela ta dyondzela — eka nkota landzela vathori.\n\nWHAT TO DO NOW:\n- Rhwala mati, swakudya, blanket ni ID.\n- Kuma ndlela yo hlayisa.\n- Kombisa leswaku u fikile eka Família.\n\nWHEN TO SEEK HELP:\nLoko ku nga ri na moto kumbe munhu a gongile, rhuma vakokwani kumbe SOS.`,
      default: `SUMMARY:\nNdzi pfuna hi timhaka to olova ta ku pfuxeka eka Mozambique.\n\nWHAT TO DO NOW:\n- Hlamusa lesvi u swivona.\n- Vula xifundzha loko u tiva.\n- Landzela rediyo ya mfumo.\n\nWHEN TO SEEK HELP:\nLoko ku na nsingo, ringa vakokwani ni SOS.`,
    },
  };

  const bag = packs[locale];
  let body = bag.default;
  if (/(risk|unsafe|danger|area)/i.test(msg)) body = bag.risk;
  else if (/(flood|rain|water|cyclone)/i.test(msg)) body = bag.flood;
  else if (/(blackout|power|electric|energy)/i.test(msg)) body = bag.blackout;
  else if (/(shelter|hospital|nearest|closest)/i.test(msg)) body = bag.shelter;

  return formatReply(body);
}
