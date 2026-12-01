import React from 'react';

const getValidImages = (entity) => {
  if (!Array.isArray(entity?.images)) return [];
  return entity.images.filter((image) => {
    if (!image?.image_url) return false;
    try {
      const protocol = new URL(image.image_url).protocol;
      return protocol === 'http:' || protocol === 'https:';
    } catch {
      return false;
    }
  });
};

const toLinearChannel = (channel) => {
  const normalized = channel / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
};

const getColorLuminance = (hexColor) => {
  const normalized = String(hexColor || '').replace('#', '');
  const channels = [0, 2, 4].map((index) => Number.parseInt(normalized.slice(index, index + 2), 16));
  if (!channels.every(Number.isFinite)) return null;

  return (
    (0.2126 * toLinearChannel(channels[0]))
    + (0.7152 * toLinearChannel(channels[1]))
    + (0.0722 * toLinearChannel(channels[2]))
  );
};

const getContrastRatio = (firstColor, secondColor) => {
  const firstLuminance = getColorLuminance(firstColor);
  const secondLuminance = getColorLuminance(secondColor);
  if (firstLuminance === null || secondLuminance === null) return 0;

  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
};

export const getContrastTheme = (hexColor) => {
  const luminance = getColorLuminance(hexColor) ?? getColorLuminance('#e10600');
  const whiteContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / 0.05;
  const useDarkText = darkContrast >= whiteContrast;

  return {
    color: useDarkText ? '#111827' : '#ffffff',
    background: useDarkText ? 'rgba(255, 255, 255, 0.92)' : 'rgba(17, 24, 39, 0.88)',
    textShadow: useDarkText ? 'none' : '0 1px 8px rgba(0, 0, 0, 0.32)'
  };
};

export const getTeamNumberTheme = (primaryColor, secondaryColor) => {
  if (getContrastRatio(primaryColor, secondaryColor) >= 3) {
    return {
      color: secondaryColor,
      background: primaryColor,
      textShadow: '0 1px 8px rgba(0, 0, 0, 0.24)'
    };
  }

  return getContrastTheme(primaryColor);
};

export const EntityGallery = ({ entity, title = 'Galería de imágenes' }) => {
  const images = getValidImages(entity);
  if (images.length === 0) return null;

  return (
    <section className="details-gallery-section" aria-label={title}>
      <h2>{title}</h2>
      <div className="details-gallery-grid">
        {images.map((image, index) => (
          <figure key={image._id || `${image.image_url}-${index}`} className="details-gallery-item">
            <img
              src={image.image_url}
              alt={image.alt_text || `${entity.nombre || 'Elemento'} (${index + 1})`}
              loading="lazy"
            />
            {image.alt_text ? <figcaption>{image.alt_text}</figcaption> : null}
          </figure>
        ))}
      </div>
    </section>
  );
};
