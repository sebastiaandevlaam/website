import {
    ShoppingBasket,
    HandHeart,
    Users,
    Mail,
    DollarSign,
    PackageCheck,
    ArrowRight,
    Home,
    House,
    Info,
    Phone,
    Menu,
    X,
    Apple,
    Megaphone,
    MapPin,
    Clock,
    Calendar,
    CalendarDays,
    Heart,
    Gift,
    Ticket,
    Handshake,
    Truck,
    Utensils,
    Soup,
    Carrot,
    Building2,
    School,
    Star,
    Sprout,
    HeartHandshake,
} from 'lucide-react';

// Icons an editor can name in Contentful. Only these are bundled — importing
// every Lucide icon would add hundreds of KB for a handful of cards.
const ICONS = {
    ShoppingBasket, HandHeart, Users, Mail, DollarSign, PackageCheck,
    ArrowRight, Home, House, Info, Phone, Menu, X, Apple, Megaphone,
    MapPin, Clock, Calendar, CalendarDays, Heart, Gift, Ticket, Handshake,
    Truck, Utensils, Soup, Carrot, Building2, School, Star, Sprout, HeartHandshake,
};

// Names lucide.dev shows that our Lucide version lacks, mapped to the
// closest icon we have.
const ALIASES = {
    Houses: House,
    PersonsHoldingHands: HeartHandshake,
};

// Editors copy names from lucide.dev, which spells them "map-pin" or
// "calendar-days"; the code spells them "MapPin". Accept either.
const toPascal = (name) =>
    String(name).trim().split(/[-_\s]+/).filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');

const Icon = ({ name, ...props }) => {
    if (!name) return null;
    const key = toPascal(name);
    const LucideIcon = ICONS[key] || ALIASES[key];
    if (!LucideIcon) {
        console.warn(`Unknown icon "${name}" — add it to src/components/Icon.jsx`);
        return null;
    }
    return <LucideIcon {...props} />;
};

export default Icon;
