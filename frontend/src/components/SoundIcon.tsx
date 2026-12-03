import {
    VolumeX,
    MessageSquare,
    Baby,
    Bell,
    Siren,
    Dog,
    DoorClosed,
    Music,
    Volume2
} from 'lucide-react';

export function getSoundIconComponent(soundName: string, size = 18) {
    const name = soundName.toLowerCase();

    if (name.includes('silêncio') || name.includes('silence') || name.includes('quiet')) {
        return <VolumeX size={size} strokeWidth={2} />;
    }

    if (
        name.includes('fala') ||
        name.includes('speech') ||
        name.includes('conversa') ||
        name.includes('narração') ||
        name.includes('monólogo')
    ) {
        return <MessageSquare size={size} strokeWidth={2} />;
    }

    if (
        name.includes('bebê') ||
        name.includes('choro') ||
        name.includes('baby') ||
        name.includes('crying') ||
        name.includes('infantil')
    ) {
        return <Baby size={size} strokeWidth={2} />;
    }

    if (name.includes('campainha') || name.includes('doorbell')) {
        return <Bell size={size} strokeWidth={2} />;
    }

    if (
        name.includes('incêndio') ||
        name.includes('fogo') ||
        name.includes('alarme') ||
        name.includes('alarm') ||
        name.includes('sirene') ||
        name.includes('siren')
    ) {
        return <Siren size={size} strokeWidth={2} />;
    }

    if (
        name.includes('cão') ||
        name.includes('cachorro') ||
        name.includes('latido') ||
        name.includes('dog') ||
        name.includes('bark')
    ) {
        return <Dog size={size} strokeWidth={2} />;
    }

    if (
        name.includes('porta') ||
        name.includes('batida') ||
        name.includes('door') ||
        name.includes('knock')
    ) {
        return <DoorClosed size={size} strokeWidth={2} />;
    }

    if (name.includes('música') || name.includes('music')) {
        return <Music size={size} strokeWidth={2} />;
    }

    return <Volume2 size={size} strokeWidth={2} />;
}