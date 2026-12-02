import React from 'react';
import { Text, TextInput, StyleSheet } from 'react-native';
import { pickFont } from './utils/fontPick';

let done = false;

function patch(Component) {
  if (!Component || typeof Component.render !== 'function') return; // versi RN tanpa render: pakai huruf bawaan
  const original = Component.render;
  Component.render = function render(...args) {
    const el = original.apply(this, args);
    if (!el || !el.props) return el;
    const pick = pickFont(StyleSheet.flatten(el.props.style));
    return pick ? React.cloneElement(el, { style: [el.props.style, pick] }) : el;
  };
}

// Pasang sekali di awal aplikasi: semua Text dan TextInput memakai Plus Jakarta Sans
// sesuai fontWeight-nya, tanpa mengubah tiap layar.
export function applyFonts() {
  if (done) return;
  done = true;
  patch(Text);
  patch(TextInput);
}
