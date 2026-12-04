export type NivelSom =
    'Normal' | 'Médio' | 'Alto' | 'Crítico';

export function classificarNivelSom(
    nomeSom: string
): NivelSom {

    const som = nomeSom
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    if (
        /sirene|siren|incendio|fire alarm|smoke|fumaca|explosao|explosion|tiro|gunshot|emergencia|emergency/.test(som)
    ) {
        return 'Crítico';
    }

    if (
        /despertador|alarm clock/.test(som)
    ) {
        return 'Médio';
    }

    if (
        /alarme|alarm/.test(som)
    ) {
        return 'Crítico';
    }

    if (
        /choro|crying|bebe|baby|buzina|horn|grito|scream|shout/.test(som)
    ) {
        return 'Alto';
    }

    if (
        /campainha|doorbell|latido|bark|cachorro|dog|porta|door|batida|knock/.test(som)
    ) {
        return 'Médio';
    }

    return 'Normal';
}