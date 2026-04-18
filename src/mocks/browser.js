if (import.meta.env.DEV) {
  // 动态引入MSW的核心函数和我们写的拦截规则
  import('msw').then(({ setupWorker }) => {
    import('./handlers').then(({ handlers }) => {
      // 启动MSW拦截器，加载所有假接口规则
      const worker = setupWorker(...handlers);
      // 启动拦截器，并在控制台提示状态
      worker.start().then(() => {
        console.log('MSW假接口已启动，可正常调用接口啦！');
      });
    });
  });
}