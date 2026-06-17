import React from "react";
import { Helmet } from 'react-helmet';

const defaultTitle = 'Luka Oto Yedek Parca';
const defaultDescription = 'OEM, plaka ve marka bazli arama ile oto yedek parca satisi icin hazir demo katalog.';

const SEO = ({ title = defaultTitle, description = defaultDescription }) => (
  <Helmet>
    <title>{title}</title>
    <meta name="description" content={description} />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content={defaultTitle} />
  </Helmet>
);

export default SEO; 
