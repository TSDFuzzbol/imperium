// Quem o soberano pode cortejar (PROPOSTA, 30/11/2026: o Tales pediu "um sistema onde pode namorar, casar, ter filhos").
// Três alianças com casas e três amores de gente comum. Só dados: as regras ficam em src/engine/systems/familia.ts.
import type { GroupId, ProvId, SkillId } from '../engine/types';

export type PretId = 'celene' | 'dario' | 'mirela' | 'tobias' | 'lia' | 'gaspar';
export interface Pretendente {
  id: PretId;
  name: string;
  female: boolean;
  age: number;
  role: string;
  prov: ProvId;
  tipo: 'alianca' | 'amor';
  grupo: GroupId; // quem se alegra (ou se ofende) com o que o soberano faz com essa pessoa
  gosta: SkillId; // a habilidade que conquista essa pessoa
  gostaTexto: string;
  afeto0: number; // afeto no começo (0 a 100)
}

export const PRETENDENTES: Record<PretId, Pretendente> = {
  celene: { id: 'celene', name: 'Celene Avarenne', female: true, age: 27, role: 'Filha mais nova da Casa Avarenne', prov: 'altamar', tipo: 'alianca', grupo: 'casa:avarenne', gosta: 'lingua', gostaTexto: 'gosta de conversa afiada', afeto0: 15 },
  dario: { id: 'dario', name: 'Dário de Veyr', female: false, age: 31, role: 'Herdeiro da Casa de Veyr', prov: 'veyra', tipo: 'alianca', grupo: 'casa:deveyr', gosta: 'aco', gostaTexto: 'respeita quem sabe segurar uma espada', afeto0: 10 },
  mirela: { id: 'mirela', name: 'Mirela Dorn', female: true, age: 29, role: 'Sobrinha do chefe da Casa Dorn, que cuida das minas', prov: 'dornhelm', tipo: 'alianca', grupo: 'casa:dorn', gosta: 'tinta', gostaTexto: 'admira quem entende de números', afeto0: 10 },
  tobias: { id: 'tobias', name: 'Tobias Frade', female: false, age: 33, role: 'Mestre-escola da Rua dos Tecelões, em Valtheris', prov: 'valtheris', tipo: 'amor', grupo: 'povo:valtheris', gosta: 'encanto', gostaTexto: 'ri fácil e gosta de quem faz rir', afeto0: 20 },
  lia: { id: 'lia', name: 'Lia Sorrel', female: true, age: 30, role: 'Ervanária de Esteren que vende na praça de Valtheris', prov: 'esteren', tipo: 'amor', grupo: 'povo:esteren', gosta: 'rostos', gostaTexto: 'quer ser entendida sem precisar falar', afeto0: 20 },
  gaspar: { id: 'gaspar', name: 'Gaspar Reno', female: false, age: 35, role: 'Capitão da guarda do palácio', prov: 'valtheris', tipo: 'amor', grupo: 'exercito', gosta: 'mao', gostaTexto: 'confia em quem não treme', afeto0: 15 },
};
export const PRET_IDS = Object.keys(PRETENDENTES) as PretId[];
