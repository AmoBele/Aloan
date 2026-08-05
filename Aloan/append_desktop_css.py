with open('css/easilon.css', 'a', encoding='utf-8') as f:
    f.write('''
/* Force hide mobile menu wrapper on desktop */
@media (min-width: 1200px) {
  .mobile-nav__wrapper {
    display: none !important;
  }
}
''')
print("Desktop CSS appended successfully.")
