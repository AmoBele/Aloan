with open('css/easilon.css', 'a', encoding='utf-8') as f:
    f.write('''
/* Mobile Menu X Animation */
.mobile-nav__btn span {
    transition: all 0.3s ease-in-out !important;
}
.mobile-nav__btn.expanded span:nth-child(1) {
    transform: translateY(11px) rotate(45deg) !important;
}
.mobile-nav__btn.expanded span:nth-child(2) {
    opacity: 0 !important;
}
.mobile-nav__btn.expanded span:nth-child(3) {
    transform: translateY(-11px) rotate(-45deg) !important;
}
''')
print("CSS animations appended successfully.")
