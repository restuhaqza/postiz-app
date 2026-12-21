export const getDiscoveryProviderLabel = (identifier: string) => {
  if (identifier === 'instagram') {
    return 'Instagram';
  }
  if (identifier === 'threads') {
    return 'Threads';
  }
  return identifier;
};

export const extractDiscoveryError = (payload: unknown, fallback: string) => {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const message = payload.message;
    if (typeof message === 'string') {
      return message;
    }
    if (Array.isArray(message) && typeof message[0] === 'string') {
      return message[0];
    }
  }

  return fallback;
};

export const formatDiscoveryCount = (value?: number) => {
  if (typeof value !== 'number') {
    return '';
  }

  return new Intl.NumberFormat('en-US').format(value);
};

export const instagramProfileUrl = (username: string) =>
  `https://www.instagram.com/${encodeURIComponent(username)}/`;
