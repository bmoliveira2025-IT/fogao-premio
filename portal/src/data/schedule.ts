export interface MatchData {
    id: string;
    home_team: string;
    away_team: string;
    home_score: number;
    away_score: number;
    date: string;
    location: string;
    championship: string;
    status: string;
    home_team_logo?: string;
    away_team_logo?: string;
    match_id?: string;
    display_time?: string;
    date_tbd?: boolean;
    round?: number;
    city?: string;
    source_url?: string;
}

interface RawScheduleItem {
    date: string;
    // Optional explicit instant for confirmed kickoff times across server time zones.
    dateIso?: string;
    homeTeam: string;
    awayTeam: string;
    competition: string;
    result?: string;
    time?: string;
    dateTbd?: boolean;
    round?: number;
    location?: string;
    city?: string;
    sourceUrl?: string;
}

const rawSchedule: RawScheduleItem[] = [
  {"date": "29/01/2026", "homeTeam": "Botafogo", "awayTeam": "Cruzeiro", "competition": "Campeonato Brasileiro", "result": "4 - 0"},
  {"date": "04/02/2026", "homeTeam": "Grêmio", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "5 - 3"},
  {"date": "12/02/2026", "homeTeam": "Fluminense", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "1 - 0"},
  {"date": "14/03/2026", "homeTeam": "Botafogo", "awayTeam": "Flamengo", "competition": "Campeonato Brasileiro", "result": "0 - 3"},
  {"date": "18/03/2026", "homeTeam": "Palmeiras", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "2 - 1"},
  {"date": "21/03/2026", "homeTeam": "Red Bull Bragantino", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "1 - 2"},
  {"date": "29/03/2026", "homeTeam": "Athletico Paranaense", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "4 - 1"},
  {"date": "01/04/2026", "homeTeam": "Botafogo", "awayTeam": "Mirassol", "competition": "Campeonato Brasileiro", "result": "3 - 2"},
  {"date": "04/04/2026", "homeTeam": "Vasco da Gama", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "1 - 2"},
  {"date": "09/04/2026", "homeTeam": "Botafogo", "awayTeam": "Caracas FC", "competition": "CONMEBOL Sudamericana", "result": "1 - 1"},
  {"date": "12/04/2026", "homeTeam": "Botafogo", "awayTeam": "Coritiba", "competition": "Campeonato Brasileiro", "result": "2 - 2"},
  {"date": "15/04/2026", "homeTeam": "Racing Club", "awayTeam": "Botafogo", "competition": "CONMEBOL Sudamericana", "result": "2 - 3"},
  {"date": "18/04/2026", "homeTeam": "Chapecoense", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "1 - 4"},
  {"date": "21/04/2026", "homeTeam": "Botafogo", "awayTeam": "Chapecoense", "competition": "Copa do Brasil", "result": "1 - 0"},
  {"date": "25/04/2026", "homeTeam": "Botafogo", "awayTeam": "Internacional", "competition": "Campeonato Brasileiro", "result": "2 - 2"},
  {"date": "28/04/2026", "homeTeam": "Botafogo", "awayTeam": "Ind. Petrolero", "competition": "CONMEBOL Sudamericana", "result": "3 - 0"},
  {"date": "02/05/2026", "homeTeam": "Botafogo", "awayTeam": "Remo", "competition": "Campeonato Brasileiro", "result": "1 - 2"},
  {"date": "06/05/2026", "homeTeam": "Botafogo", "awayTeam": "Racing Club", "competition": "CONMEBOL Sudamericana", "result": "2 - 0"},
  {"date": "10/05/2026", "homeTeam": "Atlético-MG", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "1 - 1"},
  {"date": "14/05/2026", "homeTeam": "Chapecoense", "awayTeam": "Botafogo", "competition": "Copa do Brasil", "result": "0 - 2"},
  {"date": "17/05/2026", "homeTeam": "Botafogo", "awayTeam": "Corinthians", "competition": "Campeonato Brasileiro", "result": "3 - 1"},
  {"date": "20/05/2026", "homeTeam": "Ind. Petrolero", "awayTeam": "Botafogo", "competition": "CONMEBOL Sudamericana", "result": "0 - 3"},
  {"date": "23/05/2026", "homeTeam": "São Paulo", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "0 - 1"},
  {"date": "27/05/2026", "homeTeam": "Caracas FC", "awayTeam": "Botafogo", "competition": "CONMEBOL Sudamericana", "result": "1 - 2"},
  {"date": "30/05/2026", "homeTeam": "Bahia", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "result": "1 - 1"},
  {"date": "16/07/2026", "homeTeam": "Botafogo", "awayTeam": "Santos", "competition": "Campeonato Brasileiro", "result": "2 - 1", "time": "19:30", "round": 19, "location": "Estádio Nilton Santos", "city": "Rio de Janeiro - RJ", "sourceUrl": "https://www.botafogo.com.br/noticias/botafogo-2-x-1-santos-br26"},
  {"date": "23/07/2026", "homeTeam": "Botafogo", "awayTeam": "Vitória", "competition": "Campeonato Brasileiro", "time": "19:30", "round": 4, "location": "Estádio Nilton Santos", "city": "Rio de Janeiro - RJ", "sourceUrl": "https://www.botafogo.com.br/noticias/ingressos-botafogo-x-santos-botafogo-x-vitoria", "result": "0 - 0"},
  {"date": "26/07/2026", "homeTeam": "Cruzeiro", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "16:00", "round": 20, "location": "Mineirão", "city": "Belo Horizonte - MG", "sourceUrl": "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/campeonato-brasileiro-serie-a/cbf-divulga-tabela-detalhada-das-rodadas-19-a-24-do-brasileirao-serie-a", "result": "0 - 1"},
  {"date": "16/09/2026", "homeTeam": "Botafogo", "awayTeam": "Grêmio", "competition": "Campeonato Brasileiro", "time": "19:30", "round": 21, "location": "Nilton Santos (Engenhão)", "city": "Rio de Janeiro - RJ", "sourceUrl": "https://ge.globo.com/futebol/brasileirao-serie-a/jogo/16-09-2026/botafogo-gremio.ghtml", "dateIso": "2026-09-16T19:30:00-03:00", "result": "3 - 2"},
  {"date": "08/08/2026", "homeTeam": "Botafogo", "awayTeam": "Fluminense", "competition": "Campeonato Brasileiro", "time": "21:00", "round": 22, "location": "Estádio Nilton Santos", "city": "Rio de Janeiro - RJ", "sourceUrl": "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/campeonato-brasileiro-serie-a/cbf-divulga-tabela-detalhada-das-rodadas-19-a-24-do-brasileirao-serie-a", "result": "1 - 1"},
  {"date": "16/08/2026", "homeTeam": "Vitória", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "18:30", "round": 23, "location": "Barradão", "city": "Salvador - BA", "sourceUrl": "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/campeonato-brasileiro-serie-a/cbf-divulga-tabela-detalhada-das-rodadas-19-a-24-do-brasileirao-serie-a", "result": "1 - 0"},
  {"date": "24/08/2026", "homeTeam": "Botafogo", "awayTeam": "Athletico Paranaense", "competition": "Campeonato Brasileiro", "time": "20:00", "round": 24, "location": "Estádio Nilton Santos", "city": "Rio de Janeiro - RJ", "sourceUrl": "https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/campeonato-brasileiro-serie-a/cbf-divulga-tabela-detalhada-das-rodadas-19-a-24-do-brasileirao-serie-a", "result": "2 - 3"},
  {"date": "30/08/2026", "dateIso": "2026-08-30T16:00:00-03:00", "homeTeam": "Flamengo", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "16:00", "result": "3 - 0"},
  {"date": "06/09/2026", "homeTeam": "Botafogo", "awayTeam": "Palmeiras", "competition": "Campeonato Brasileiro", "time": "18:30", "dateIso": "2026-09-06T18:30:00-03:00", "location": "Nilton Santos (Engenhão)", "round": 26, "sourceUrl": "https://ge.globo.com/rj/futebol/brasileirao-serie-a/jogo/06-09-2026/botafogo-palmeiras.ghtml", "result": "0 - 0"},
  {"date": "12/09/2026", "homeTeam": "Botafogo", "awayTeam": "Red Bull Bragantino", "competition": "Campeonato Brasileiro", "time": "20:30", "round": 27, "dateIso": "2026-09-12T20:30:00-03:00", "location": "Nilton Santos (Engenhão)", "sourceUrl": "https://ge.globo.com/rj/futebol/brasileirao-serie-a/jogo/12-09-2026/botafogo-bragantino.ghtml", "result": "1 - 1"},
  {"date": "19/09/2026", "homeTeam": "Mirassol", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "17:00", "round": 28, "dateIso": "2026-09-19T17:00:00-03:00", "location": "Maião", "sourceUrl": "https://ge.globo.com/sp/tem-esporte/futebol/brasileirao-serie-a/jogo/19-09-2026/mirassol-botafogo.ghtml", "result": "2 - 0"},
  {"date": "07/10/2026", "homeTeam": "Botafogo", "awayTeam": "Vasco da Gama", "competition": "Campeonato Brasileiro", "time": "A definir"},
  {"date": "12/10/2026", "homeTeam": "Coritiba", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "16:00", "round": 30, "dateIso": "2026-10-12T16:00:00-03:00", "location": "Couto Pereira", "sourceUrl": "https://ge.globo.com/pr/futebol/brasileirao-serie-a/jogo/12-10-2026/coritiba-botafogo.ghtml", "result": "1 - 1"},
  {"date": "17/10/2026", "homeTeam": "Botafogo", "awayTeam": "Chapecoense", "competition": "Campeonato Brasileiro", "time": "18:00", "round": 31, "dateIso": "2026-10-17T18:00:00-03:00", "location": "Nilton Santos (Engenhão)", "sourceUrl": "https://ge.globo.com/rj/futebol/brasileirao-serie-a/jogo/17-10-2026/botafogo-chapecoense.ghtml", "result": "1 - 0"},
  {"date": "24/10/2026", "homeTeam": "Internacional", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "16:30", "round": 32, "dateIso": "2026-10-24T16:30:00-03:00", "location": "Beira-Rio", "sourceUrl": "https://ge.globo.com/rs/futebol/brasileirao-serie-a/jogo/24-10-2026/internacional-botafogo.ghtml", "result": "3 - 0"},
  {"date": "28/10/2026", "homeTeam": "Remo", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "21:30", "round": 33, "dateIso": "2026-10-28T21:30:00-03:00", "location": "Mangueirão", "sourceUrl": "https://ge.globo.com/pa/futebol/brasileirao-serie-a/jogo/28-10-2026/remo-botafogo.ghtml", "result": "2 - 1"},
  {"date": "04/11/2026", "homeTeam": "Botafogo", "awayTeam": "Atlético-MG", "competition": "Campeonato Brasileiro", "time": "21:30", "round": 34, "dateIso": "2026-11-04T21:30:00-03:00", "location": "Nilton Santos (Engenhão)", "sourceUrl": "https://ge.globo.com/rj/futebol/brasileirao-serie-a/jogo/04-11-2026/botafogo-atletico-mg.ghtml", "result": "1 - 0"},
  {"date": "18/11/2026", "homeTeam": "Corinthians", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "21:30", "round": 35, "dateIso": "2026-11-18T21:30:00-03:00", "location": "Neo Química Arena", "sourceUrl": "https://ge.globo.com/sp/futebol/brasileirao-serie-a/jogo/18-11-2026/corinthians-botafogo.ghtml", "result": "4 - 0"},
  {"date": "23/11/2026", "homeTeam": "Botafogo", "awayTeam": "São Paulo", "competition": "Campeonato Brasileiro", "time": "20:00", "round": 36, "dateIso": "2026-11-23T20:00:00-03:00", "location": "Nilton Santos (Engenhão)", "sourceUrl": "https://ge.globo.com/rj/futebol/brasileirao-serie-a/jogo/23-11-2026/botafogo-sao-paulo.ghtml", "result": "1 - 1"},
  {"date": "28/11/2026", "homeTeam": "Botafogo", "awayTeam": "Bahia", "competition": "Campeonato Brasileiro", "time": "21:00", "round": 37, "dateIso": "2026-11-28T21:00:00-03:00", "location": "Nilton Santos (Engenhão)", "sourceUrl": "https://ge.globo.com/rj/futebol/brasileirao-serie-a/jogo/28-11-2026/botafogo-bahia.ghtml", "result": "1 - 2"},
  {"date": "02/12/2026", "homeTeam": "Santos", "awayTeam": "Botafogo", "competition": "Campeonato Brasileiro", "time": "21:30", "round": 38, "dateIso": "2026-12-02T21:30:00-03:00", "location": "Vila Belmiro", "sourceUrl": "https://ge.globo.com/sp/santos-e-regiao/futebol/brasileirao-serie-a/jogo/02-12-2026/santos-botafogo.ghtml", "result": "4 - 0"}
];

function parseDate(dateStr: string, timeStr?: string): string {
    const [day, month, year] = dateStr.split('/').map(Number);
    let hours = 0;
    let minutes = 0;
    
    if (timeStr && timeStr !== 'A definir' && timeStr.includes(':')) {
        [hours, minutes] = timeStr.split(':').map(Number);
    }
    
    const date = new Date(year, month - 1, day, hours, minutes);
    return date.toISOString();
}

export const botafogoSchedule: MatchData[] = rawSchedule.map((m, index) => {
    let home_score = 0;
    let away_score = 0;
    let status = 'AGENDADO';
    
    if (m.result) {
        const [h, a] = m.result.split(' - ').map(s => parseInt(s.trim()));
        home_score = h;
        away_score = a;
        status = 'FINALIZADO';
    }

    const getLogo = (name: string) => {
        const map: Record<string, string> = {
            'Botafogo': '/logos/botafogo.png',
            'Cruzeiro': '/logos/cruzeiro.png',
            'Grêmio': '/logos/gremio.png',
            'Vasco da Gama': '/logos/vasco.png',
            'Flamengo': '/logos/flamengo.png',
            'Palmeiras': '/logos/palmeiras.png',
            'Red Bull Bragantino': '/logos/bragantino.png',
            'Athletico Paranaense': '/logos/athletico-pr.png',
            'Mirassol': '/logos/mirassol.png',
            'Coritiba': '/logos/coritiba.png',
            'Chapecoense': '/logos/chapecoense.png',
            'Internacional': '/logos/internacional.png',
            'Remo': '/logos/remo.png',
            'Corinthians': '/logos/corinthians.png',
            'São Paulo': '/logos/sao-paulo.png',
            'Vitória': '/logos/vitoria.png',
            'Fluminense': '/logos/fluminense.png',
            'Bahia': '/logos/bahia.png',
            'Santos': '/logos/santos.png',
            'Atlético-MG': '/logos/atletico-mg.png',
            'Barcelona SC': '/logos/barcelona-sc.png',
            'Caracas FC': '/logos/caracas-fc.png',
            'Racing Club': '/logos/racing-club.png',
            'Ind. Petrolero': '/logos/independiente-petrolero.png',
        };
        return map[name] || '';
    };
    
    return {
        id: `espn-${index}`,
        home_team: m.homeTeam,
        away_team: m.awayTeam,
        home_score,
        away_score,
        date: m.dateIso ? new Date(m.dateIso).toISOString() : parseDate(m.date, m.time),
        location: m.location || (m.homeTeam === 'Botafogo' ? 'Estádio Nilton Santos' : 'A definir'),
        championship: m.competition,
        status: status,
        display_time: m.time || (m.result ? 'FIM' : ''),
        date_tbd: Boolean(m.dateTbd),
        round: m.round,
        city: m.city,
        source_url: m.sourceUrl,
        home_team_logo: getLogo(m.homeTeam),
        away_team_logo: getLogo(m.awayTeam),
    };
});
