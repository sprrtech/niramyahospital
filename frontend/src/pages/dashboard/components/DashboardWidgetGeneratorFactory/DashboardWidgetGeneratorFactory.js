import React from 'react';

import DummyWidget from '../DummyWidget/DummyWidget';
import WelcomeWidget from '../WelcomeWidget/WelcomeWidget';

const DashboardWidgetGeneratorFactory = {
  Widget_Welcome: () => (
    <WelcomeWidget />
  ),
  Widget2: () => (
    <DummyWidget />
  ),
  Widget3: () => (
    <DummyWidget />
  ),
  Widget4: () => (
    <DummyWidget />
  ),
};

export default DashboardWidgetGeneratorFactory;
