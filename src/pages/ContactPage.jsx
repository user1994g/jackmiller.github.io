import React from 'react';
import { Link } from 'react-router-dom';

import usePageSeo from '../hooks/usePageSeo';
import { Interior, Opening } from './InteriorLayout';

const ContactPage = () => {
  usePageSeo({ url: 'https://jackmillermedia.com/contact/' });

  return (
    <Interior className="edition-contact">
      <Opening label="Contact" title="Get in touch">
        <p>If you have a film or a photo shoot in mind, I’d like to hear about it.</p>
      </Opening>
      <section className="studio-wrap" aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="edition-label">Find me online</h2>
        <a
          className="edition-contact__row"
          href="https://github.com/user1994g"
          target="_blank"
          rel="noopener noreferrer"
        >
          <strong>GitHub</strong><span>user1994g</span><small>Public profile</small>
        </a>
        <Link className="edition-contact__row" to="/">
          <strong>Main portfolio</strong><span>Jack Miller Media</span><small>Films &amp; photographs</small>
        </Link>
      </section>
    </Interior>
  );
};

export default ContactPage;
