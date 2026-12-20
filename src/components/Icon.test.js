import { describe, it, expect, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Icon from './Icon';

const render = (name) => renderToStaticMarkup(createElement(Icon, { name }));

describe('Icon', () => {
    it('accepts the code spelling and the lucide.dev spelling', () => {
        expect(render('MapPin')).toContain('<svg');
        expect(render('map-pin')).toBe(render('MapPin'));
        expect(render('calendar-days')).toBe(render('CalendarDays'));
        expect(render('megaphone')).toBe(render('Megaphone'));
        expect(render(' clock ')).toContain('<svg');
    });

    it('maps names our Lucide version lacks to the closest icon', () => {
        expect(render('houses')).toBe(render('House'));
        expect(render('persons-holding-hands')).toBe(render('HeartHandshake'));
    });

    it('renders nothing for an unknown or empty name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        expect(render('no-such-icon')).toBe('');
        expect(render('')).toBe('');
        expect(warn).toHaveBeenCalledOnce();
        warn.mockRestore();
    });
});
