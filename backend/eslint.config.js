import globals from "globals";

export default [
  {
    ignores: [
      "node_modules/**",
      "coverage/**",
      "prisma/migrations/**"
    ]
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.jest
      }
    },
    rules: {
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_"
        }
      ],
      "no-undef": "error",
      "no-console": "off",
      "eqeqeq": ["error", "always"],
      "prefer-const": "error"
    }
  }
];
