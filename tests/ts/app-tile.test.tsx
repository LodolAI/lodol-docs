import { fireEvent, render } from '@testing-library/react';
import { AppTile } from '@/components/app-tile';

jest.mock('next/image', () => {
  const MockImage = ({ src, alt, onError }: { src: string; alt: string; onError?: () => void }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={onError} />
  );
  MockImage.displayName = 'MockImage';
  return { __esModule: true, default: MockImage };
});

const LOGO = 'https://www.lodol.com/app-icons/taggun-icon.png';

describe('AppTile', () => {
  it('shows the logo', () => {
    const { container } = render(<AppTile name="Taggun" logo={LOGO} />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(LOGO);
  });

  it('shows the initials when there is no logo', () => {
    const { container } = render(<AppTile name="Taggun" />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('T');
  });

  it("falls back to the initials when the logo doesn't load", () => {
    const { container } = render(<AppTile name="Velo Payments" logo={LOGO} />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('VP');
  });
});
