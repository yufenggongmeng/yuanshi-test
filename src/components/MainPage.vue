<template>
  <div class="main-container">
    <h1>工单管理系统</h1>
    <div class="content-wrapper">
      <div class="table-section">
        <h2>工单列表</h2>
        <a-table
          :columns="columns"
          :data-source="tasksData"
          row-key="id"
          pagination="false"
          size="middle"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'action'">
              <a-button
                v-if="isAdmin"
                type="link"
                danger
                @click="handleDelete(record.id)"
              >
                Delete
              </a-button>
              <span v-else></span>
            </template>
            <template v-if="column.key === 'overtime'">
              <span>{{ record.overtime ? 'Yes' : 'No' }}</span>
            </template>
            <template v-if="column.key === 'hours'">
              <span>{{ formatHours(record.hours) }}</span>
            </template>
          </template>
        </a-table>
      </div>

      <div class="chart-section">
        <h2>Project Hours Distribution</h2>
        <div ref="chartRef" class="chart-container"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, computed } from 'vue';
import { message } from 'ant-design-vue';
import * as echarts from 'echarts';
import { useRouter } from 'vue-router';

const router = useRouter();
const chartRef = ref(null);
let chartInstance = null;

const tasksData = reactive([
  {
    id: '001',
    project: 'Road Project A',
    overtime: true,
    hours: 3.5,
    created_at: '2024-04-10 10:30'
  },
  {
    id: '002',
    project: 'Bridge Maintenance B',
    overtime: false,
    hours: 2,
    created_at: '2024-04-09 13:00'
  },
  {
    id: '003',
    project: 'Pipeline Fix C',
    overtime: true,
    hours: 4.5,
    created_at: '2024-04-08 08:00'
  },
  {
    id: '004',
    project: 'Bridge Maintenance B',
    overtime: true,
    hours: 3,
    created_at: '2024-04-07 16:45'
  },
  {
    id: '005',
    project: 'Tunnel Cleaning D',
    overtime: false,
    hours: 8.1,
    created_at: '2024-04-03 11:43'
  }
]);

const isAdmin = computed(() => {
  return sessionStorage.getItem('isAdmin') === 'true';
});

const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 80
  },
  {
    title: 'Project',
    dataIndex: 'project',
    key: 'project',
    ellipsis: true
  },
  {
    title: 'Overtime',
    dataIndex: 'overtime',
    key: 'overtime',
    width: 100
  },
  {
    title: 'Hours',
    dataIndex: 'hours',
    key: 'hours',
    width: 100
  },
  {
    title: 'Created At',
    dataIndex: 'created_at',
    key: 'created_at',
    width: 160
  },
  {
    title: 'Action',
    key: 'action',
    width: 80,
    fixed: 'right'
  }
];

const formatHours = (hours) => {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const handleDelete = (id) => {
  const index = tasksData.findIndex(item => item.id === id);
  if (index !== -1) {
    tasksData.splice(index, 1);
    message.success('工单已删除');
    updateChart();
  }
};

const getProjectHoursDistribution = () => {
  const distribution = {};
  tasksData.forEach(task => {
    if (distribution[task.project]) {
      distribution[task.project] += task.hours;
    } else {
      distribution[task.project] = task.hours;
    }
  });
  return distribution;
};

const initChart = () => {
  if (chartRef.value && !chartInstance) {
    chartInstance = echarts.init(chartRef.value);
    updateChart();
  }
};

const updateChart = () => {
  if (!chartInstance) return;
  
  const distribution = getProjectHoursDistribution();
  const projectNames = Object.keys(distribution);
  const hours = Object.values(distribution);
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: (params) => {
        const data = params[0];
        return `${data.name}<br/>Hours: ${data.value.toFixed(2)}`;
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: projectNames,
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      name: 'Hours'
    },
    series: [
      {
        name: 'Project Hours',
        type: 'bar',
        data: hours,
        itemStyle: {
          color: '#1890ff'
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}'
        }
      }
    ]
  };
  
  chartInstance.setOption(option);
};

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize();
  }
};

onMounted(() => {
  const username = sessionStorage.getItem('username');
  if (!username) {
    router.push('/');
  }

  initChart();

  window.addEventListener('resize', handleResize);
});

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
  window.removeEventListener('resize', handleResize);
});
</script>

<style lang="less" scoped>
.main-container {
  padding: 20px;
  background-color: #f0f2f5;
  min-height: 100vh;

  h1 {
    margin-bottom: 30px;
    color: #1890ff;
    text-align: center;
  }

  .content-wrapper {
    background-color: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .table-section {
    margin-bottom: 30px;
    width: 70%;
    margin-right: 14px;

    h2 {
      margin-bottom: 20px;
      font-size: 18px;
      color: #333;
    }
  }

  .chart-section {
    width: 30%;
    h2 {
      margin-bottom: 20px;
      font-size: 18px;
      color: #333;
    }

    .chart-container {
      width: 100%;
      height: 400px;
    }
  }
}
</style>