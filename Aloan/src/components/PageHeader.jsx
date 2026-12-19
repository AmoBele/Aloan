import React from 'react';
import { Link } from 'react-router-dom';

export default function PageHeader({ title }) {
  return (
    <section className="page-header">
      <div
        className="page-header__bg"
        style={{ backgroundImage: 'url(/images/imag7.jpg)', backgroundColor: '#000' }}
      />
      <div className="container">
        <ul className="easilon-breadcrumb list-unstyled">
          <li><Link to="/">Home</Link></li>
          <li><span>{title}</span></li>
        </ul>
        <h2 className="page-header__title">{title}</h2>
      </div>
    </section>
  );
}
