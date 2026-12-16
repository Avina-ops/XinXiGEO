import { ref, watch } from "vue";

export const useReportNavigation = (getSections) => {
  const reportNav = ref(null);
  const activeIndex = ref(0);

  const goToSection = (index) => {
    const nav = reportNav.value;
    const section = getSections()[index];
    if (!section) return;
    const wrap = nav.closest(".el-scrollbar__wrap");
    wrap.scrollTop +=
      section.getBoundingClientRect().top -
      wrap.getBoundingClientRect().top -
      nav.offsetHeight -
      14;
    activeIndex.value = index;
  };

  watch(reportNav, (nav, previous, onCleanup) => {
    if (!nav) return;
    const wrap = nav.closest(".el-scrollbar__wrap");
    const update = () => {
      const sections = getSections();
      const atBottom =
        wrap.scrollTop > 0 &&
        wrap.scrollTop + wrap.clientHeight >= wrap.scrollHeight - 1;
      const boundary = nav.getBoundingClientRect().bottom + 15;
      activeIndex.value = atBottom
        ? sections.length - 1
        : Math.max(
            0,
            sections.findLastIndex(
              (section) => section.getBoundingClientRect().top <= boundary,
            ),
          );
    };
    const observer = new ResizeObserver(update);
    observer.observe(nav.parentElement);
    observer.observe(wrap);
    wrap.addEventListener("scroll", update);
    onCleanup(() => {
      observer.disconnect();
      wrap.removeEventListener("scroll", update);
    });
  });

  return {
    reportNav,
    activeIndex,
    goToSection,
  };
};
