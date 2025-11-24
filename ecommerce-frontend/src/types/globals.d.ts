// Global type declarations for CSS and other file imports

// For CSS Module imports (e.g., import styles from './component.module.css')
declare module "*.module.css" {
  const classes: { [key: string]: string };
  export default classes;
}

declare module "*.module.scss" {
  const classes: { [key: string]: string };
  export default classes;
}

declare module "*.module.sass" {
  const classes: { [key: string]: string };
  export default classes;
}

// For global CSS imports (side-effect imports like import './globals.css')
declare module "*.css";
declare module "*.scss";
declare module "*.sass";
