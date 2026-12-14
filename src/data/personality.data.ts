import {BIRTHDAY_CONFIG, PersonalityDimension} from '../config/birthday.config';
import {clampScore} from '../utils/birthdayEngine';

export function getPersonalityDimensions(): PersonalityDimension[] {
  const keys: PersonalityDimension['key'][] = [
    'curiosity',
    'empathy',
    'riskAversion',
    'logicBias',
    'emotionalResponse',
    'adaptability',
  ];

  return keys.map((key) => {
    const detail = BIRTHDAY_CONFIG.personalityDetails[key];
    return {
      key,
      label: detail.label,
      score: clampScore(BIRTHDAY_CONFIG.personality[key]),
      previousScore: clampScore(detail.previousScore),
      deltaLabel: detail.deltaLabel,
      description: detail.description,
      accentColor: detail.accentColor,
    };
  });
}

export function getPrimaryMetricCards(): PersonalityDimension[] {
  const all = getPersonalityDimensions();
  const order: PersonalityDimension['key'][] = ['curiosity', 'riskAversion', 'logicBias', 'empathy'];
  return order.map((key) => all.find((d) => d.key === key)!);
}
