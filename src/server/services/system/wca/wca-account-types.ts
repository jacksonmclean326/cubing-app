export type WcaAccount = {
  class: 'user';
  id: number;
  name: string;
  url: string;
  wca_id: string | null;
  country_iso2: string | null;
  gender: string | null;
  avatar: {
    url: string;
    thumb_url: string | null;
    is_default: boolean;
  };
};

export type WcaAccountError =
  'WCA user lookup failed' | 'WCA user lookup returned invalid response';
