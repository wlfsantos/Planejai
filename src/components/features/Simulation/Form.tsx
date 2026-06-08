import { simulationFormSteps } from '@/data/simulation'

import { FormStep } from './FormStep'
import { StepProgress } from '@/components/features/Simulation/Progress'

export const SimulationForm = () => {
  const currentStep = simulationFormSteps[0]

  return (
    <>
      <StepProgress currentStep={1} totalSteps={6} />
      <FormStep key={currentStep.id} {...currentStep} />
    </>
  )
}