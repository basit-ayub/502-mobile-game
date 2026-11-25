// TypeScript declarations for CSS imported by Expo's web-specific starter files.
declare module '*.css';
declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}
