import { reactive } from "vue";
import { visibilitySections } from "../../utils/visibilitySections.js";

// 可见性诊断报告
export const visibilityNavigation = reactive({
  sections: visibilitySections(),
  activeIndex: 0,
  target: "",
});
