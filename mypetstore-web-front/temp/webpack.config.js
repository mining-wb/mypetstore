const path = require('path');

// 清理加载前的文件
const {CleanWebpackPlugin}=require('clean-webpack-plugin');

//去除license.txt
const TerserPlugin=require('terser-webpack-plugin');

//单独打包css文件,同时js引入的css不在生效，需要html link+js require
const MiniCssExtractPlugin = require('mini-css-extract-plugin');


var config = {
  mode: 'development',  // 或者 'production'
  entry: {
    index: ['./src/page/index/index.js'],
    order: ['./src/page/order/order.js'],
  },
  output: {
    filename: 'js/[name].js',
    path: path.resolve(__dirname, 'dist'),
    // clean: true,
  },
  module: {
    rules: [
      //css打包
      {
        test: /\.css$/,
        use: [{
          loader : MiniCssExtractPlugin.loader,
          options : {
            publicPath : '../'  //假如你的当前网址是dist/index，里面使用了'images/banner.png'，这个路径会映射为'dist/images/banner.png'
          }
        } ,
        'css-loader'],
      },
      //images打包
       // 处理小文件：将小于 limit 的文件转为 Base64 编码（内嵌）
       {
        test: /\.(png|svg|jpg|gif)$/,
        type: 'asset/inline',  // 小文件转为 Base64 字符串
        parser: {
          dataUrlCondition: {
            maxSize: 1024,  // 小于 1KB 的文件转为 Base64 格式
          },
        },
      },
      
      // 处理大文件：将大于 limit 的文件输出为单独文件
      {
        test: /\.(png|svg|jpg|gif)$/,
        type: 'asset/resource',  // 输出为单独文件
        generator: {
          filename: 'images/[name].[ext]',  // 输出到 images 目录，不加哈希
        },
      },
    ],
  },
  plugins :[
    // new CleanWebpackPlugin(['dist']),
    new CleanWebpackPlugin(),
    new MiniCssExtractPlugin({
      filename : 'css/[name].css'
    }),
  ],
  optimization : {
    minimize: false,//是否压缩
    minimizer:[
      new TerserPlugin({
        extractComments: false,//不将注释提取到单独文件中
      })
    ],
    splitChunks: {
      // chunks: 'async',
      // minSize: 20000,
      // minRemainingSize: 0,
      // minChunks: 1,
      // maxAsyncRequests: 30,
      // maxInitialRequests: 30,
      // enforceSizeThreshold: 50000,
      cacheGroups: {
        // defaultVendors: {
        //   test: /[\\/]node_modules[\\/]/,
        //   priority: -10,
        //   reuseExistingChunk: true,
        // },
        // default: {
        //   minChunks: 2,
        //   priority: -20,
        //   reuseExistingChunk: true,
        // },
        commons : {
          name : 'util',
          chunks : 'all',
          minChunks : 2,//最少被两个文件引用过
          minSize : 0,//公共文件多大时独立
        },
        // vendors : {

        // },
      },
    },
  },
  externals: {
    'jquery' : 'window.jQuery' //webpack会用网页引用的替代模块的jquery，即便在js里导入jquery插件，导入的也是网页引用
  }
};

module.exports = config;