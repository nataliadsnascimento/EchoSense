import {
    Bell,
    Baby,
    Siren,
    AlertTriangle,
    Dog,
    Cat,
    Bird,
    DoorClosed,
    Smartphone,
    MessageSquare,
    Hand,
    Music,
    Megaphone,
    Car,
    CloudRain,
    CloudLightning,
    Wind,
    Flame,
    Keyboard,
    VolumeX,
    Volume2
} from 'lucide-react';

const traducoes: Record<string, string> = {
    'Narration, monologue': 'Narração ou monólogo',
    'Middle Eastern music': 'Música do Oriente Médio',
    'Music of Asia': 'Música asiática',
    'Hands': 'Mãos',
    'Clapping': 'Palmas',
    'Applause': 'Aplausos',
    'Ping': 'Som de notificação',
    'Inside, small room': 'Ambiente interno pequeno',
    'Inside, large room or hall': 'Ambiente interno grande',
    'Outside, urban or manmade': 'Ambiente externo urbano',
    'Outside, rural or natural': 'Ambiente externo rural',
    'Wood block': 'Bloco de madeira',

    // Vozes e sons humanos
    'Speech': 'Fala',
    'Conversation': 'Conversa',
    'Male speech, man speaking': 'Voz masculina',
    'Female speech, woman speaking': 'Voz feminina',
    'Child speech, kid speaking': 'Voz infantil',
    'Baby cry, infant cry': 'Choro de bebê',
    'Laughter': 'Risada',
    'Crying, sobbing': 'Choro',
    'Screaming': 'Grito',
    'Shout': 'Grito',
    'Whispering': 'Sussurro',
    'Breathing': 'Respiração',
    'Cough': 'Tosse',
    'Sneeze': 'Espirro',
    'Snoring': 'Ronco',
    'Singing': 'Canto',

    // Animais
    'Animal': 'Animal',
    'Dog': 'Cachorro',
    'Bark': 'Latido',
    'Bow-wow': 'Latido de cachorro',
    'Growling': 'Rosnado',
    'Cat': 'Gato',
    'Meow': 'Miado',
    'Bird': 'Pássaro',
    'Bird vocalization, bird call, bird song': 'Canto de pássaro',
    'Cowbell': 'Sino de gado',
    'Moo': 'Mugido',

    // Alertas e emergência
    'Doorbell': 'Campainha',
    'Ding-dong': 'Campainha',
    'Siren': 'Sirene',
    'Alarm': 'Alarme',
    'Fire alarm': 'Alarme de incêndio',
    'Smoke detector, smoke alarm': 'Alarme de fumaça',
    'Emergency vehicle': 'Veículo de emergência',
    'Ambulance (siren)': 'Sirene de ambulância',
    'Police car (siren)': 'Sirene de polícia',
    'Explosion': 'Explosão',
    'Gunshot, gunfire': 'Disparo de arma',
    'Glass': 'Vidro',
    'Shatter': 'Estilhaçamento',
    'Breaking': 'Quebra',

    // Sons domésticos
    'Door': 'Porta',
    'Door slam': 'Porta batendo',
    'Knock': 'Batida na porta',
    'Telephone': 'Telefone',
    'Telephone bell ringing': 'Telefone tocando',
    'Ringtone': 'Toque de celular',
    'Typing': 'Digitação',
    'Computer keyboard': 'Teclado de computador',
    'Tick': 'Tique',
    'Clock': 'Relógio',
    'Vacuum cleaner': 'Aspirador de pó',
    'Microwave oven': 'Micro-ondas',
    'Blender': 'Liquidificador',
    'Electric toothbrush': 'Escova de dentes elétrica',
    'Hair dryer': 'Secador de cabelo',
    'Footsteps': 'Passos',
    'Walk, footsteps': 'Passos',

    // Trânsito
    'Vehicle': 'Veículo',
    'Car': 'Carro',
    'Car horn, honking': 'Buzina de carro',
    'Traffic noise, roadway noise': 'Barulho do trânsito',
    'Motorcycle': 'Motocicleta',
    'Truck': 'Caminhão',
    'Bus': 'Ônibus',
    'Engine': 'Motor',
    'Aircraft': 'Aeronave',

    // Natureza
    'Rain': 'Chuva',
    'Thunder': 'Trovão',
    'Thunderstorm': 'Tempestade',
    'Wind': 'Vento',
    'Water': 'Água',
    'Stream': 'Córrego',
    'Waves, surf': 'Ondas do mar',
    'Fire': 'Fogo',

    // Música e outros sons
    'Music': 'Música',
    'Musical instrument': 'Instrumento musical',
    'Guitar': 'Guitarra ou violão',
    'Piano': 'Piano',
    'Drum': 'Tambor',
    'Silence': 'Silêncio',
    'Noise': 'Ruído',
    'White noise': 'Ruído branco',
    'Background noise': 'Ruído de fundo',
    'Static': 'Estática',
    'Buzz': 'Zumbido',
    'Hum': 'Som contínuo',
    'Clicking': 'Cliques',
    'Tap': 'Batida leve',
    'Rustle': 'Farfalhar'
};

export function traduzirSom(nome: string): string {
    return traducoes[nome.trim()] ?? nome;
}

export function getIconeSom(nome: string, size = 18) {
    const som = traduzirSom(nome).toLowerCase();

    if (som.includes('campainha')) {
        return <Bell size={size} strokeWidth={2} />;
    }

    if (som.includes('bebê') || som.includes('voz infantil')) {
        return <Baby size={size} strokeWidth={2} />;
    }

    if (
        som.includes('alarme') ||
        som.includes('sirene') ||
        som.includes('emergência') ||
        som.includes('incêndio')
    ) {
        return <Siren size={size} strokeWidth={2} />;
    }

    if (som.includes('explosão') || som.includes('disparo')) {
        return <AlertTriangle size={size} strokeWidth={2} />;
    }

    if (
        som.includes('cachorro') ||
        som.includes('latido') ||
        som.includes('rosnado')
    ) {
        return <Dog size={size} strokeWidth={2} />;
    }

    if (som.includes('gato') || som.includes('miado')) {
        return <Cat size={size} strokeWidth={2} />;
    }

    if (som.includes('pássaro')) {
        return <Bird size={size} strokeWidth={2} />;
    }

    if (som.includes('porta')) {
        return <DoorClosed size={size} strokeWidth={2} />;
    }

    if (
        som.includes('telefone') ||
        som.includes('celular') ||
        som.includes('notificação')
    ) {
        return <Smartphone size={size} strokeWidth={2} />;
    }

    if (
        som.includes('fala') ||
        som.includes('voz') ||
        som.includes('conversa') ||
        som.includes('narração')
    ) {
        return <MessageSquare size={size} strokeWidth={2} />;
    }

    if (som.includes('palmas') || som.includes('aplausos')) {
        return <Hand size={size} strokeWidth={2} />;
    }

    if (
        som.includes('música') ||
        som.includes('canto') ||
        som.includes('instrumento')
    ) {
        return <Music size={size} strokeWidth={2} />;
    }

    if (som.includes('buzina')) {
        return <Megaphone size={size} strokeWidth={2} />;
    }

    if (
        som.includes('carro') ||
        som.includes('veículo') ||
        som.includes('trânsito')
    ) {
        return <Car size={size} strokeWidth={2} />;
    }

    if (som.includes('chuva')) {
        return <CloudRain size={size} strokeWidth={2} />;
    }

    if (som.includes('trovão') || som.includes('tempestade')) {
        return <CloudLightning size={size} strokeWidth={2} />;
    }

    if (som.includes('vento')) {
        return <Wind size={size} strokeWidth={2} />;
    }

    if (som.includes('fogo')) {
        return <Flame size={size} strokeWidth={2} />;
    }

    if (som.includes('teclado') || som.includes('digitação')) {
        return <Keyboard size={size} strokeWidth={2} />;
    }

    if (som.includes('silêncio')) {
        return <VolumeX size={size} strokeWidth={2} />;
    }

    return <Volume2 size={size} strokeWidth={2} />;
}