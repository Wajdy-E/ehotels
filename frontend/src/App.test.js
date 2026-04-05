import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./apiClient', () => ({
  api: {
    get: jest.fn().mockResolvedValue({ data: { customers: [] } }),
    post: jest.fn().mockResolvedValue({ data: { rooms: [] } }),
    put: jest.fn().mockResolvedValue({ data: { message: 'ok' } }),
  },
}));

test('renders brand', async () => {
  render(<App />);
  expect(await screen.findByRole('link', { name: /eHotels/i })).toBeInTheDocument();
});
