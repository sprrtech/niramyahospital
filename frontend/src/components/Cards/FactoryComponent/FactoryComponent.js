const FactoryComponent = ({ generatorFactory, sectionName, ...others }) => {
  if (!sectionName || !generatorFactory) {
    return null;
  }

  const sectionHandler = generatorFactory[sectionName];
  if (!sectionHandler) {
    return null;
  }

  return sectionHandler(others);
};

export default FactoryComponent;
