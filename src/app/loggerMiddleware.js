
const loggerMiddleware = (store) => (next) => (action) => {
  console.group(`Redux Action: ${action.type}`);

  console.log("Dispatched Action:", action);

  const result = next(action);

  console.log("Updated Redux State:", store.getState());

  console.groupEnd();

  return result;
};

export default loggerMiddleware;
