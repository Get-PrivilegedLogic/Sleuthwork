import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PracticeCase } from './PracticeCase';

const renderCase = () =>
    render(
        <MemoryRouter>
            <PracticeCase nextCase={{ label: 'Play', title: 'The Welcome Party', to: '/story/chapter-1/0' }} />
        </MemoryRouter>
    );

describe('PracticeCase', () => {
    it('guides a player from clue to mark to accusation', () => {
        renderCase();
        const cell = () => screen.getByRole('button', { name: /^Raven, Attic/ });

        expect(cell()).toHaveAccessibleName('Raven, Attic: not marked');
        fireEvent.click(cell());
        expect(cell()).toHaveAccessibleName('Raven, Attic: ruled out');
        expect(screen.getByText(/only one suspect could have been/)).toBeInTheDocument();
        fireEvent.click(cell());
        expect(screen.getByText(/clue 2 says otherwise/)).toBeInTheDocument();

        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cook' }));
        expect(screen.getByRole('link', { name: 'Play: The Welcome Party' })).toHaveAttribute('href', '/story/chapter-1/0');
    });

    it('explains a wrong accusation and lets the player try again', () => {
        renderCase();
        fireEvent.click(screen.getByRole('button', { name: 'Butler' }));
        expect(screen.getByRole('status')).toHaveTextContent('Not the butler');
        fireEvent.click(screen.getByRole('button', { name: 'Raven' }));
        expect(screen.getByRole('status')).toHaveTextContent('Clue 2 clears the raven');
        fireEvent.click(screen.getByRole('button', { name: 'Cook' }));
        expect(screen.getByRole('status')).toHaveTextContent('It was the cook');
    });
});
