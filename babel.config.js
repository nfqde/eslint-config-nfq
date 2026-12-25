module.exports = {
    comments: false,
    env: {test: {plugins: ['istanbul']}},
    overrides: [
        {
            parserOpts: {plugins: ['typescript']},
            test: /\.ts$/u
        },
        {
            presets: [['@babel/preset-react']],
            test: /\.[jt]sx$/u
        }
    ],
    plugins: [
        ['@babel/plugin-proposal-decorators', {version: '2023-11'}],
        '@babel/plugin-transform-class-static-block',
        '@babel/plugin-transform-typescript'
    ],
    presets: [
        ['@babel/preset-env', {modules: false}],
        ['@babel/preset-typescript']
    ]
};