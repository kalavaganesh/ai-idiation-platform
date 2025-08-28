module.exports = {
  webpack: {
    configure: {
      resolve: {
        fallback: {
          fs: false,
          path: false,
          os: false
        }
      },
      watchOptions: {
        poll: true,
        ignored: /node_modules/
      }
    }
  }
};